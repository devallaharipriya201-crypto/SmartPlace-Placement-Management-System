const DOCUMENT_DB_NAME = "SmartPlaceDocuments";
const DOCUMENT_STORE_NAME = "uploadedDocuments";

// Open the browser database used for actual PDF files.
function openDocumentDatabase() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error("IndexedDB is not available in this browser."));
            return;
        }

        const request = indexedDB.open(DOCUMENT_DB_NAME, 1);

        request.onupgradeneeded = event => {
            const database = event.target.result;
            if (!database.objectStoreNames.contains(DOCUMENT_STORE_NAME)) {
                database.createObjectStore(DOCUMENT_STORE_NAME, { keyPath: "id" });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error("Could not open document storage."));
        request.onblocked = () => reject(new Error("Document storage is busy. Close other SmartPlace tabs and try again."));
    });
}

// Store the actual PDF data, not just its filename.
async function saveUploadedDocument(id, file) {
    if (!id || !file) throw new Error("A document ID and PDF file are required.");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        throw new Error("Only PDF documents can be saved.");
    }

    const database = await openDocumentDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(DOCUMENT_STORE_NAME, "readwrite");
        const store = transaction.objectStore(DOCUMENT_STORE_NAME);
        const pdfBlob = file.slice(0, file.size, file.type || "application/pdf");

        store.put({
            id: String(id),
            fileName: file.name,
            fileType: file.type || "application/pdf",
            fileData: pdfBlob,
            savedAt: new Date().toISOString()
        });

        transaction.oncomplete = () => {
            database.close();
            resolve(true);
        };
        transaction.onerror = () => {
            database.close();
            reject(transaction.error || new Error("Could not save the PDF."));
        };
        transaction.onabort = () => {
            database.close();
            reject(transaction.error || new Error("PDF saving was cancelled."));
        };
    });
}

// Retrieve an actual PDF previously saved in IndexedDB.
async function getUploadedDocument(id) {
    const database = await openDocumentDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(DOCUMENT_STORE_NAME, "readonly");
        const request = transaction.objectStore(DOCUMENT_STORE_NAME).get(String(id));

        request.onsuccess = () => {
            const record = request.result || null;
            database.close();
            resolve(record);
        };
        request.onerror = () => {
            database.close();
            reject(request.error || new Error("Could not retrieve the PDF."));
        };
        transaction.onabort = () => {
            database.close();
            reject(transaction.error || new Error("PDF retrieval was cancelled."));
        };
    });
}

// Open the selected PDF in a new browser tab.
async function viewUploadedDocument(id) {
    const newTab = window.open("about:blank", "_blank");
    if (!newTab) {
        alert("Please allow pop-ups for SmartPlace, then try again.");
        return;
    }

    try {
        const record = await getUploadedDocument(id);
        if (!record || !record.fileData) {
            newTab.close();
            alert("This PDF is not stored in this browser yet. Please upload the PDF again from Student Profile and save the profile.");
            return;
        }

        const blob = record.fileData instanceof Blob
            ? record.fileData
            : new Blob([record.fileData], { type: record.fileType || "application/pdf" });
        const fileURL = URL.createObjectURL(blob);
        newTab.location.href = fileURL;
        newTab.document.title = record.fileName || "SmartPlace PDF";
        // Keep the object URL alive while the PDF tab is open.
        setTimeout(() => URL.revokeObjectURL(fileURL), 5 * 60 * 1000);
    } catch (error) {
        console.error("Unable to open uploaded document:", error);
        newTab.close();
        alert("Unable to open the PDF: " + (error.message || "Unknown error"));
    }
}
