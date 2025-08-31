// import { create, IPFSHTTPClient } from "ipfs-http-client";
// import { IFile } from "../interfaces/ifile.interface";
// import { PersssistFile } from "../interfaces/persssist-file.interface";

// export class AppStorage {
//     ipfs: IPFSHTTPClient;
//     untar: any;

//     constructor() {
//         // Load from environment (Pinata JWT)
//         const projectId = "pinata";
//         const pinataJWT = process.env.NEXT_PUBLIC_PINATA_JWT as string;
//         // const pinataJWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiIxZThhNzNkNS01YWQwLTRkODgtODliNS1iNjc1YzNkZDdkZDIiLCJlbWFpbCI6InNtcml0aWkuMDYuMDVAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBpbl9wb2xpY3kiOnsicmVnaW9ucyI6W3siZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiRlJBMSJ9LHsiZGVzaXJlZFJlcGxpY2F0aW9uQ291bnQiOjEsImlkIjoiTllDMSJ9XSwidmVyc2lvbiI6MX0sIm1mYV9lbmFibGVkIjpmYWxzZSwic3RhdHVzIjoiQUNUSVZFIn0sImF1dGhlbnRpY2F0aW9uVHlwZSI6InNjb3BlZEtleSIsInNjb3BlZEtleUtleSI6ImI0NjBlYWUzMjNhYjE2YzNiNjQwIiwic2NvcGVkS2V5U2VjcmV0IjoiOTFiYjM5NjNjZDA4NTI3OWFmZjYxZTQ1NmVmYzI1Y2MwM2NhYjZhYjQ1NGNhMjNhODA3MGVmYzlkOWVmNjU0NCIsImV4cCI6MTc4ODEyNDQ5Nn0.V_DACwedRixcKywu6GCuilhvOUyVSJaaPPKTU-TMmgw";

//         if (!pinataJWT) {
//             throw new Error("PINATA_JWT not found in .env");
//         }

//         // Initialize IPFS client with Pinata gateway
//         this.ipfs = create({
//             url: "https://api.pinata.cloud/psa", // Pinata's IPFS HTTP API endpoint
//             headers: {
//                 authorization: `Bearer ${pinataJWT}`,
//             },
//         });

//         this.initialize();
//     }

//     // Load js-untar only in browser
//     private async initialize() {
//         if (typeof window === "undefined") return;
//         this.untar = await require("js-untar");
//     }

//     // // Upload file to IPFS (Pinata)
//     // async upload(file: IFile) {
//     //     if (!file || !file.buffer) throw "file not provided";
//     //     if (!this.ipfs) throw "ipfs not initialized";

//     //     const blob = new Blob([file.buffer], { type: file.type });
//     //     const result = await this.ipfs.add(blob);
//     //     return result; // returns { path: 'IPFS hash', cid, size, ... }
//     // }

//     async upload(fileOrGeojson: IFile | object) {
//     if (!this.ipfs) throw "ipfs not initialized";

//     let blob;

//     // Case 1: Raw file (like before)
//     if ((fileOrGeojson as IFile).buffer) {
//         const file = fileOrGeojson as IFile;
//         blob = new Blob([file.buffer], { type: file.type });
//     } 
//     // Case 2: GeoJSON object
//     else if (typeof fileOrGeojson === "object") {
//         const geojsonString = JSON.stringify(fileOrGeojson, null, 2); // pretty JSON
//         blob = new Blob([geojsonString], { type: "application/geo+json" });
//     } 
//     else {
//         throw "Invalid input: must be a file buffer or GeoJSON object";
//     }

//     const result = await this.ipfs.add(blob);
//     return result; // { path: 'CID', cid, size, ... }
// }

//     // Download file from IPFS
//     async download(file: PersssistFile) {
//         if (typeof window === "undefined") return;
//         const iterable = this.ipfs.get(file.filePath);
//         const chunks: Uint8Array[] = [];

//         for await (const b of iterable) {
//             chunks.push(b);
//         }

//         const tarball = new Blob(chunks, { type: "application/x-tar" });
//         const tarAsArrayBuffer = await tarball.arrayBuffer();
//         const result = await this.untar(tarAsArrayBuffer);
//         const resultFile = new Blob([result[0].buffer], { type: file.fileType });
//         const url = window.URL.createObjectURL(resultFile);
//         this.downloadURL(url, file.fileName);
//     }

//     // Helper to trigger download in browser
//     private downloadURL(data: any, fileName: string) {
//         const a = document.createElement("a");
//         a.href = data;
//         a.download = fileName;
//         document.body.appendChild(a);
//         a.click();
//         a.remove();
//     }

//     listFiles() {
//         // implement if needed
//     }
// }



import { IFile } from "../interfaces/ifile.interface";
import { PersssistFile } from "../interfaces/persssist-file.interface";

export class AppStorage {
    untar: any;

    constructor() {
        this.initialize();
    }

    // Load js-untar only in browser
    private async initialize() {
        if (typeof window === "undefined") return;
        this.untar = await require("js-untar");
    }

    // Upload using Pinata REST API
    async upload(fileOrGeojson: IFile | object) {
        if (!fileOrGeojson) throw new Error("file not provided");

        const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";
        const formData = new FormData();

        // Case 1: raw file (IFile with buffer)
        if ((fileOrGeojson as IFile).buffer) {
            const file = fileOrGeojson as IFile;
            const blob = new Blob([file.buffer], { type: file.type });
            formData.append("file", blob, file.name || "upload.bin");
        }
        // Case 2: GeoJSON object
        else if (typeof fileOrGeojson === "object") {
            const geojsonString = JSON.stringify(fileOrGeojson, null, 2);
            const blob = new Blob([geojsonString], { type: "application/geo+json" });
            formData.append("file", blob, "data.geojson");
        }

        const res = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.NEXT_PUBLIC_PINATA_JWT}`,
            },
            body: formData,
        });

        if (!res.ok) {
            const err = await res.text();
            throw new Error("Pinata upload failed: " + err);
        }

        return await res.json(); // { IpfsHash, PinSize, Timestamp }
    }

    // Download function (optional, but you’ll need CID instead of filePath)
    async download(file: PersssistFile) {
        if (typeof window === "undefined") return;
        const res = await fetch(`https://gateway.pinata.cloud/ipfs/${file.filePath}`);
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        this.downloadURL(url, file.fileName);
    }

    private downloadURL(data: any, fileName: string) {
        const a = document.createElement("a");
        a.href = data;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
}
