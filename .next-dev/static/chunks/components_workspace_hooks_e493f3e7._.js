(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/workspace/hooks/use-documents-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useDocumentsSlice",
    ()=>useDocumentsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useDocumentsSlice(param) {
    let { activeWorkspace, airGapped, updateActiveWorkspaceLocal, setSelectedVaultDocId } = param;
    _s();
    const [isTransformingDoc, setIsTransformingDoc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [reindexingDocId, setReindexingDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jobProgressByDocId, setJobProgressByDocId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const addNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[addNote]": (title, bodyText, folderId)=>{
            const cleanTitle = title.trim() || "یادداشت جدید";
            const cleanBody = bodyText.trim();
            if (!cleanBody) {
                return {
                    ok: false,
                    error: "متن یادداشت نمی‌تواند خالی باشد."
                };
            }
            const tempId = "doc_tmp_".concat(Date.now().toString(36));
            const now = new Date().toISOString();
            const optimistic = {
                id: tempId,
                title: cleanTitle,
                format: "note",
                folderId,
                status: "indexing",
                progressPercent: 25,
                sizeBytes: new TextEncoder().encode(cleanBody).length,
                updatedAt: now,
                summary: cleanBody.slice(0, 200),
                chunks: [
                    {
                        id: "".concat(tempId, "_c1"),
                        section: "متن یادداشت",
                        pageLabel: "صفحه ۱",
                        text: cleanBody
                    }
                ]
            };
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[addNote]": (ws)=>({
                        ...ws,
                        documents: [
                            optimistic,
                            ...ws.documents
                        ]
                    })
            }["useDocumentsSlice.useCallback[addNote]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                workspaceId: activeWorkspace.id,
                folderId,
                title: cleanTitle,
                rawText: cleanBody,
                format: "note"
            }).then({
                "useDocumentsSlice.useCallback[addNote]": (res)=>{
                    if (res.document) {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[addNote]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[addNote]": (d)=>d.id === tempId ? res.document : d
                                    }["useDocumentsSlice.useCallback[addNote]"])
                                })
                        }["useDocumentsSlice.useCallback[addNote]"]);
                        setSelectedVaultDocId(res.document.id);
                    }
                }
            }["useDocumentsSlice.useCallback[addNote]"]).catch({
                "useDocumentsSlice.useCallback[addNote]": (err)=>{
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[addNote]": (ws)=>({
                                ...ws,
                                documents: ws.documents.filter({
                                    "useDocumentsSlice.useCallback[addNote]": (d)=>d.id !== tempId
                                }["useDocumentsSlice.useCallback[addNote]"])
                            })
                    }["useDocumentsSlice.useCallback[addNote]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ذخیره یادداشت ناموفق بود.");
                }
            }["useDocumentsSlice.useCallback[addNote]"]);
            return {
                ok: true
            };
        }
    }["useDocumentsSlice.useCallback[addNote]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        setSelectedVaultDocId
    ]);
    const editNote = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[editNote]": (docId, title, bodyText)=>{
            const cleanTitle = title.trim();
            const cleanBody = bodyText.trim();
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[editNote]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[editNote]": (d)=>d.id === docId ? {
                                    ...d,
                                    title: cleanTitle || d.title,
                                    summary: cleanBody.slice(0, 200),
                                    updatedAt: new Date().toISOString(),
                                    chunks: [
                                        {
                                            id: "".concat(docId, "_c1"),
                                            section: "متن یادداشت",
                                            pageLabel: "صفحه ۱",
                                            text: cleanBody
                                        }
                                    ]
                                } : d
                        }["useDocumentsSlice.useCallback[editNote]"])
                    })
            }["useDocumentsSlice.useCallback[editNote]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
                title: cleanTitle,
                rawText: cleanBody
            }).catch({
                "useDocumentsSlice.useCallback[editNote]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ویرایش سند ناموفق بود.")
            }["useDocumentsSlice.useCallback[editNote]"]);
        }
    }["useDocumentsSlice.useCallback[editNote]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const renameDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[renameDocument]": (docId, newTitle)=>{
            const trimmed = newTitle.trim();
            if (!trimmed) return {
                ok: false,
                error: "عنوان سند نمی‌تواند خالی باشد."
            };
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[renameDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[renameDocument]": (d)=>d.id === docId ? {
                                    ...d,
                                    title: trimmed
                                } : d
                        }["useDocumentsSlice.useCallback[renameDocument]"])
                    })
            }["useDocumentsSlice.useCallback[renameDocument]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
                title: trimmed
            }).catch({
                "useDocumentsSlice.useCallback[renameDocument]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("تغییر نام سند ناموفق بود.")
            }["useDocumentsSlice.useCallback[renameDocument]"]);
            return {
                ok: true
            };
        }
    }["useDocumentsSlice.useCallback[renameDocument]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const moveDocumentToFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[moveDocumentToFolder]": (docId, targetFolderId)=>{
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[moveDocumentToFolder]": (ws)=>({
                        ...ws,
                        documents: ws.documents.map({
                            "useDocumentsSlice.useCallback[moveDocumentToFolder]": (d)=>d.id === docId ? {
                                    ...d,
                                    folderId: targetFolderId
                                } : d
                        }["useDocumentsSlice.useCallback[moveDocumentToFolder]"])
                    })
            }["useDocumentsSlice.useCallback[moveDocumentToFolder]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeWorkspace.id, docId, {
                folderId: targetFolderId
            }).catch({
                "useDocumentsSlice.useCallback[moveDocumentToFolder]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("انتقال سند به پوشه ناموفق بود.")
            }["useDocumentsSlice.useCallback[moveDocumentToFolder]"]);
            return {
                ok: true
            };
        }
    }["useDocumentsSlice.useCallback[moveDocumentToFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const deleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[deleteDocument]": (docId)=>{
            updateActiveWorkspaceLocal({
                "useDocumentsSlice.useCallback[deleteDocument]": (ws)=>({
                        ...ws,
                        documents: ws.documents.filter({
                            "useDocumentsSlice.useCallback[deleteDocument]": (d)=>d.id !== docId
                        }["useDocumentsSlice.useCallback[deleteDocument]"])
                    })
            }["useDocumentsSlice.useCallback[deleteDocument]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].trashDocument(activeWorkspace.id, docId).then({
                "useDocumentsSlice.useCallback[deleteDocument]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند به سطل بازیافت منتقل شد.")
            }["useDocumentsSlice.useCallback[deleteDocument]"]).catch({
                "useDocumentsSlice.useCallback[deleteDocument]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("حذف سند ناموفق بود.")
            }["useDocumentsSlice.useCallback[deleteDocument]"]);
        }
    }["useDocumentsSlice.useCallback[deleteDocument]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const uploadFiles = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[uploadFiles]": async function(files) {
            let folderId = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : null;
            const list = Array.from(files);
            for (const file of list){
                const tempId = "doc_up_".concat(Date.now().toString(36), "_").concat(Math.random().toString(36).slice(2, 6));
                const placeholder = {
                    id: tempId,
                    title: file.name,
                    format: "pdf",
                    folderId,
                    status: "indexing",
                    progressPercent: 15,
                    sizeBytes: file.size,
                    updatedAt: new Date().toISOString(),
                    summary: "در حال پردازش و نمایه‌سازی سند روی سرور...",
                    chunks: []
                };
                updateActiveWorkspaceLocal({
                    "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                            ...ws,
                            documents: [
                                placeholder,
                                ...ws.documents
                            ]
                        })
                }["useDocumentsSlice.useCallback[uploadFiles]"]);
                try {
                    const fd = new FormData();
                    fd.append("file", file);
                    fd.append("workspaceId", activeWorkspace.id);
                    if (folderId) fd.append("folderId", folderId);
                    const uploaded = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadDocumentForm(fd);
                    const realDocId = uploaded.documentId || tempId;
                    if (uploaded.document) {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === tempId ? {
                                                ...uploaded.document,
                                                status: "indexing",
                                                progressPercent: 30
                                            } : d
                                    }["useDocumentsSlice.useCallback[uploadFiles]"])
                                })
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    } else {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === tempId ? {
                                                ...d,
                                                id: realDocId,
                                                status: "indexing",
                                                progressPercent: 30
                                            } : d
                                    }["useDocumentsSlice.useCallback[uploadFiles]"])
                                })
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    }
                    let jobFailed = false;
                    let jobFailureReason = "";
                    if (uploaded.jobId) {
                        await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].streamIngestionJob(uploaded.jobId, {
                            "useDocumentsSlice.useCallback[uploadFiles]": (ev)=>{
                                const rawStatus = String(ev.data.status || "").toLowerCase();
                                var _ev_data_progress, _ref;
                                const progressVal = Number((_ref = (_ev_data_progress = ev.data.progress) !== null && _ev_data_progress !== void 0 ? _ev_data_progress : ev.data.progressPct) !== null && _ref !== void 0 ? _ref : 50);
                                const isDoneEvent = ev.event === "done" || rawStatus === "ready" || rawStatus === "completed";
                                const isErrorEvent = ev.event === "error" || rawStatus === "failed";
                                if (isErrorEvent) {
                                    jobFailed = true;
                                    jobFailureReason = String(ev.data.error || ev.data.detail || ev.data.message || "پردازش سند روی سرور ناموفق بود.");
                                    updateActiveWorkspaceLocal({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                                ...ws,
                                                documents: ws.documents.map({
                                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId || d.id === tempId ? {
                                                            ...d,
                                                            status: "failed",
                                                            errorReason: jobFailureReason
                                                        } : d
                                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                    setJobProgressByDocId({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (prev)=>{
                                            const copy = {
                                                ...prev
                                            };
                                            delete copy[realDocId];
                                            return copy;
                                        }
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                } else if (isDoneEvent) {
                                    updateActiveWorkspaceLocal({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                                ...ws,
                                                documents: ws.documents.map({
                                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId || d.id === tempId ? {
                                                            ...d,
                                                            id: realDocId,
                                                            status: "ready",
                                                            progressPercent: 100
                                                        } : d
                                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                    setJobProgressByDocId({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (prev)=>{
                                            const copy = {
                                                ...prev
                                            };
                                            delete copy[realDocId];
                                            return copy;
                                        }
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                } else if (ev.event === "progress" || ev.event === "stage") {
                                    const progress = Number.isFinite(progressVal) ? progressVal : 50;
                                    const label = String(ev.data.label || ev.data.stage || "در حال نمایه‌سازی...");
                                    setJobProgressByDocId({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (prev)=>({
                                                ...prev,
                                                [realDocId]: {
                                                    stage: String(ev.data.stage || ""),
                                                    label,
                                                    progress
                                                }
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                    updateActiveWorkspaceLocal({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                                ...ws,
                                                documents: ws.documents.map({
                                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId || d.id === tempId ? {
                                                            ...d,
                                                            id: realDocId,
                                                            progressPercent: progress,
                                                            status: progress >= 100 ? "ready" : "indexing"
                                                        } : d
                                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                                            })
                                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                                }
                            }
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    } else {
                        updateActiveWorkspaceLocal({
                            "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                    ...ws,
                                    documents: ws.documents.map({
                                        "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === realDocId || d.id === tempId ? {
                                                ...d,
                                                id: realDocId,
                                                status: "ready",
                                                progressPercent: 100
                                            } : d
                                    }["useDocumentsSlice.useCallback[uploadFiles]"])
                                })
                        }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    }
                    if (jobFailed) {
                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(jobFailureReason || "پردازش «".concat(file.name, "» ناموفق بود."));
                    } else {
                        var _uploaded_document_chunks;
                        var _uploaded_document_chunks_length;
                        if (!uploaded.document || ((_uploaded_document_chunks_length = (_uploaded_document_chunks = uploaded.document.chunks) === null || _uploaded_document_chunks === void 0 ? void 0 : _uploaded_document_chunks.length) !== null && _uploaded_document_chunks_length !== void 0 ? _uploaded_document_chunks_length : 0) === 0) {
                            const synced = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listDocuments(activeWorkspace.id).catch({
                                "useDocumentsSlice.useCallback[uploadFiles]": ()=>null
                            }["useDocumentsSlice.useCallback[uploadFiles]"]);
                            if (synced === null || synced === void 0 ? void 0 : synced.documents) {
                                updateActiveWorkspaceLocal({
                                    "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                            ...ws,
                                            documents: synced.documents
                                        })
                                }["useDocumentsSlice.useCallback[uploadFiles]"]);
                            }
                        }
                        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند «".concat(file.name, "» با موفقیت پردازش و نمایه شد."));
                    }
                } catch (err) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[uploadFiles]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useDocumentsSlice.useCallback[uploadFiles]": (d)=>d.id === tempId ? {
                                            ...d,
                                            status: "failed",
                                            errorReason: err instanceof Error ? err.message : "خطا در بارگذاری سند"
                                        } : d
                                }["useDocumentsSlice.useCallback[uploadFiles]"])
                            })
                    }["useDocumentsSlice.useCallback[uploadFiles]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بارگذاری «".concat(file.name, "» ناموفق بود."));
                }
            }
        }
    }["useDocumentsSlice.useCallback[uploadFiles]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const importWebLinkViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[importWebLinkViaApi]": async function(url, customTitle) {
            let folderId = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : null;
            try {
                const fetched = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].fetchWebImport({
                    url,
                    airGapped
                });
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                    workspaceId: activeWorkspace.id,
                    folderId: folderId !== null && folderId !== void 0 ? folderId : null,
                    title: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || fetched.title,
                    rawText: fetched.content,
                    format: "web",
                    sourceUrl: fetched.url
                });
                if (res.document) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[importWebLinkViaApi]": (ws)=>({
                                ...ws,
                                documents: [
                                    res.document,
                                    ...ws.documents
                                ]
                            })
                    }["useDocumentsSlice.useCallback[importWebLinkViaApi]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("صفحه وب «".concat(fetched.title, "» به کتابخانه افزوده شد."));
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[importWebLinkViaApi]"], [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const searchSearxViaApi = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[searchSearxViaApi]": async (query)=>{
            const clean = query.trim();
            if (!clean) {
                return {
                    results: [],
                    sourceNode: "searxng"
                };
            }
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].searchWeb({
                    query: clean,
                    airGapped,
                    limit: 8
                });
                return {
                    results: res.results || [],
                    sourceNode: res.sourceNode || "searxng"
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "جست‌وجوی وب ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    results: [],
                    sourceNode: "searxng",
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[searchSearxViaApi]"], [
        airGapped
    ]);
    const addFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[addFolder]": async (input)=>{
            const cleanName = input.name.trim();
            if (!cleanName) return {
                ok: false,
                error: "نام پوشه الزامی است."
            };
            try {
                var _input_parentId, _input_description, _input_allowUploads;
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "create",
                    workspaceId: activeWorkspace.id,
                    name: cleanName,
                    parentId: (_input_parentId = input.parentId) !== null && _input_parentId !== void 0 ? _input_parentId : null,
                    description: (_input_description = input.description) !== null && _input_description !== void 0 ? _input_description : "",
                    allowUploads: (_input_allowUploads = input.allowUploads) !== null && _input_allowUploads !== void 0 ? _input_allowUploads : true
                });
                if (res.folders) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[addFolder]": (ws)=>({
                                ...ws,
                                folders: res.folders
                            })
                    }["useDocumentsSlice.useCallback[addFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پوشه «".concat(cleanName, "» ایجاد شد."));
                    const created = res.folders.find({
                        "useDocumentsSlice.useCallback[addFolder].created": (f)=>f.name === cleanName
                    }["useDocumentsSlice.useCallback[addFolder].created"]);
                    return {
                        ok: true,
                        folder: created
                    };
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ایجاد پوشه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[addFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const updateFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[updateFolder]": async (input)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "update",
                    workspaceId: activeWorkspace.id,
                    ...input
                });
                if (res.folders) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[updateFolder]": (ws)=>({
                                ...ws,
                                folders: res.folders
                            })
                    }["useDocumentsSlice.useCallback[updateFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("تغییرات پوشه ذخیره شد.");
                    const updated = res.folders.find({
                        "useDocumentsSlice.useCallback[updateFolder].updated": (f)=>f.id === input.folderId
                    }["useDocumentsSlice.useCallback[updateFolder].updated"]);
                    return {
                        ok: true,
                        folder: updated
                    };
                }
                return {
                    ok: true
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "ویرایش پوشه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[updateFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const toggleFolderUploadPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[toggleFolderUploadPolicy]": async (folderId)=>{
            const folder = activeWorkspace.folders.find({
                "useDocumentsSlice.useCallback[toggleFolderUploadPolicy].folder": (f)=>f.id === folderId
            }["useDocumentsSlice.useCallback[toggleFolderUploadPolicy].folder"]);
            if (!folder) return {
                ok: false,
                error: "پوشه یافت نشد."
            };
            return updateFolder({
                folderId,
                allowUploads: folder.allowUploads === false
            });
        }
    }["useDocumentsSlice.useCallback[toggleFolderUploadPolicy]"], [
        activeWorkspace.folders,
        updateFolder
    ]);
    const deleteFolder = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[deleteFolder]": async function(folderId) {
            let mode = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "move_up";
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "delete",
                    workspaceId: activeWorkspace.id,
                    folderId,
                    deleteMode: mode
                });
                let removedFolderIds = [
                    folderId
                ];
                let removedDocumentIds = [];
                if (res.folders) {
                    const nextFolderIdSet = new Set(res.folders.map({
                        "useDocumentsSlice.useCallback[deleteFolder]": (f)=>f.id
                    }["useDocumentsSlice.useCallback[deleteFolder]"]));
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[deleteFolder]": (ws)=>{
                            const targetFolder = ws.folders.find({
                                "useDocumentsSlice.useCallback[deleteFolder].targetFolder": (f)=>f.id === folderId
                            }["useDocumentsSlice.useCallback[deleteFolder].targetFolder"]);
                            var _targetFolder_parentId;
                            const fallbackParentId = (_targetFolder_parentId = targetFolder === null || targetFolder === void 0 ? void 0 : targetFolder.parentId) !== null && _targetFolder_parentId !== void 0 ? _targetFolder_parentId : null;
                            const removedSet = new Set(ws.folders.filter({
                                "useDocumentsSlice.useCallback[deleteFolder]": (f)=>!nextFolderIdSet.has(f.id)
                            }["useDocumentsSlice.useCallback[deleteFolder]"]).map({
                                "useDocumentsSlice.useCallback[deleteFolder]": (f)=>f.id
                            }["useDocumentsSlice.useCallback[deleteFolder]"]));
                            removedSet.add(folderId);
                            removedFolderIds = Array.from(removedSet);
                            let nextDocuments = ws.documents;
                            if (mode === "cascade") {
                                removedDocumentIds = ws.documents.filter({
                                    "useDocumentsSlice.useCallback[deleteFolder]": (d)=>d.folderId && removedSet.has(d.folderId)
                                }["useDocumentsSlice.useCallback[deleteFolder]"]).map({
                                    "useDocumentsSlice.useCallback[deleteFolder]": (d)=>d.id
                                }["useDocumentsSlice.useCallback[deleteFolder]"]);
                                nextDocuments = ws.documents.filter({
                                    "useDocumentsSlice.useCallback[deleteFolder]": (d)=>!d.folderId || !removedSet.has(d.folderId)
                                }["useDocumentsSlice.useCallback[deleteFolder]"]);
                            } else {
                                nextDocuments = ws.documents.map({
                                    "useDocumentsSlice.useCallback[deleteFolder]": (d)=>d.folderId && removedSet.has(d.folderId) ? {
                                            ...d,
                                            folderId: fallbackParentId
                                        } : d
                                }["useDocumentsSlice.useCallback[deleteFolder]"]);
                            }
                            return {
                                ...ws,
                                folders: res.folders,
                                documents: nextDocuments
                            };
                        }
                    }["useDocumentsSlice.useCallback[deleteFolder]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("پوشه حذف شد.");
                }
                return {
                    ok: true,
                    removedFolderIds,
                    removedDocumentIds
                };
            } catch (err) {
                const msg = err instanceof Error ? err.message : "حذف پوشه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                return {
                    ok: false,
                    error: msg
                };
            }
        }
    }["useDocumentsSlice.useCallback[deleteFolder]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const runTransform = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[runTransform]": async (operation, documentIds, customTitle)=>{
            setIsTransformingDoc(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].runTransform({
                    workspaceId: activeWorkspace.id,
                    operation,
                    documentIds,
                    outputTitle: (customTitle === null || customTitle === void 0 ? void 0 : customTitle.trim()) || undefined
                });
                const outDoc = res.document || res.output;
                if (outDoc) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[runTransform]": (ws)=>({
                                ...ws,
                                documents: [
                                    outDoc,
                                    ...ws.documents
                                ]
                            })
                    }["useDocumentsSlice.useCallback[runTransform]"]);
                }
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("عملیات تبدیل «".concat(operation, "» انجام شد."));
                return true;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "عملیات تبدیل سند ناموفق بود.");
                return false;
            } finally{
                setIsTransformingDoc(false);
            }
        }
    }["useDocumentsSlice.useCallback[runTransform]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal
    ]);
    const retryOrCompleteDocument = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (docId)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].reindexDocument(docId).then({
                "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (res)=>{
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (d)=>d.id === docId ? res.document ? {
                                            ...res.document,
                                            status: "ready",
                                            progressPercent: 100
                                        } : {
                                            ...d,
                                            status: "ready",
                                            progressPercent: 100
                                        } : d
                                }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"])
                            })
                    }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سند با موفقیت مجدداً پردازش و آماده شد.");
                }
            }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"]).catch({
                "useDocumentsSlice.useCallback[retryOrCompleteDocument]": (err)=>{
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تلاش مجدد پردازش سند ناموفق بود.");
                }
            }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"]);
        }
    }["useDocumentsSlice.useCallback[retryOrCompleteDocument]"], [
        updateActiveWorkspaceLocal
    ]);
    const reindexDocumentAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[reindexDocumentAction]": async (docId)=>{
            setReindexingDocId(docId);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].reindexDocument(docId);
                let jobFailed = false;
                let jobError = "";
                if (res.jobId) {
                    await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].streamIngestionJob(res.jobId, {
                        "useDocumentsSlice.useCallback[reindexDocumentAction]": (ev)=>{
                            const rawStatus = String(ev.data.status || "").toLowerCase();
                            if (ev.event === "error" || rawStatus === "failed") {
                                jobFailed = true;
                                jobError = String(ev.data.error || ev.data.detail || "بازنمایه‌سازی سند ناموفق بود.");
                            } else if (ev.event === "progress" || ev.event === "stage") {
                                var _ev_data_progress, _ref;
                                const progress = Number((_ref = (_ev_data_progress = ev.data.progress) !== null && _ev_data_progress !== void 0 ? _ev_data_progress : ev.data.progressPct) !== null && _ref !== void 0 ? _ref : 50);
                                setJobProgressByDocId({
                                    "useDocumentsSlice.useCallback[reindexDocumentAction]": (prev)=>({
                                            ...prev,
                                            [docId]: {
                                                stage: String(ev.data.stage || "reindexing"),
                                                label: String(ev.data.label || "در حال بازنمایه‌سازی..."),
                                                progress: Number.isFinite(progress) ? progress : 50
                                            }
                                        })
                                }["useDocumentsSlice.useCallback[reindexDocumentAction]"]);
                            }
                        }
                    }["useDocumentsSlice.useCallback[reindexDocumentAction]"]);
                    setJobProgressByDocId({
                        "useDocumentsSlice.useCallback[reindexDocumentAction]": (prev)=>{
                            const copy = {
                                ...prev
                            };
                            delete copy[docId];
                            return copy;
                        }
                    }["useDocumentsSlice.useCallback[reindexDocumentAction]"]);
                }
                if (jobFailed) {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(jobError || "بازنمایه‌سازی سند ناموفق بود.");
                    return;
                }
                if (res.document) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[reindexDocumentAction]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useDocumentsSlice.useCallback[reindexDocumentAction]": (d)=>d.id === docId ? res.document : d
                                }["useDocumentsSlice.useCallback[reindexDocumentAction]"])
                            })
                    }["useDocumentsSlice.useCallback[reindexDocumentAction]"]);
                }
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("بازنمایه‌سازی سند تکمیل شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازنمایه‌سازی سند ناموفق بود.");
            } finally{
                setReindexingDocId(null);
            }
        }
    }["useDocumentsSlice.useCallback[reindexDocumentAction]"], [
        updateActiveWorkspaceLocal
    ]);
    const retryFailedSectionsAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useDocumentsSlice.useCallback[retryFailedSectionsAction]": async (docId)=>{
            setReindexingDocId(docId);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].retryFailedSections(docId);
                if (res.document) {
                    updateActiveWorkspaceLocal({
                        "useDocumentsSlice.useCallback[retryFailedSectionsAction]": (ws)=>({
                                ...ws,
                                documents: ws.documents.map({
                                    "useDocumentsSlice.useCallback[retryFailedSectionsAction]": (d)=>d.id === docId ? res.document : d
                                }["useDocumentsSlice.useCallback[retryFailedSectionsAction]"])
                            })
                    }["useDocumentsSlice.useCallback[retryFailedSectionsAction]"]);
                }
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("بخش‌های ناموفق سند مجدداً استخراج و نمایه شدند.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تلاش مجدد بخش‌های ناموفق انجام نشد.");
            } finally{
                setReindexingDocId(null);
            }
        }
    }["useDocumentsSlice.useCallback[retryFailedSectionsAction]"], [
        updateActiveWorkspaceLocal
    ]);
    return {
        addNote,
        editNote,
        renameDocument,
        moveDocumentToFolder,
        deleteDocument,
        uploadFiles,
        importWebLinkViaApi,
        searchSearxViaApi,
        addFolder,
        updateFolder,
        toggleFolderUploadPolicy,
        deleteFolder,
        runTransform,
        isTransformingDoc,
        retryOrCompleteDocument,
        reindexingDocId,
        reindexDocumentAction,
        retryFailedSectionsAction,
        jobProgressByDocId
    };
}
_s(useDocumentsSlice, "6YwZZJsAAdB7nDRcc53Xv3RvGwE=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-research-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useResearchSlice",
    ()=>useResearchSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useResearchSlice(param) {
    let { activeWorkspace, effectiveThreadId, setActiveThreadId, airGapped, ragConfig, globalEnabledInThread, updateActiveWorkspaceLocal } = param;
    _s();
    const [isSending, setIsSending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [streamingStageLabel, setStreamingStageLabel] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const abortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const createThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[createThread]": ()=>{
            const newId = "thr_".concat(Date.now().toString(36));
            const now = new Date().toISOString();
            const thread = {
                id: newId,
                title: "پژوهش جدید",
                updatedAt: now,
                mode: "grounded",
                messages: []
            };
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[createThread]": (ws)=>({
                        ...ws,
                        threads: [
                            thread,
                            ...ws.threads
                        ]
                    })
            }["useResearchSlice.useCallback[createThread]"]);
            setActiveThreadId(newId);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                id: newId,
                workspaceId: activeWorkspace.id,
                title: thread.title,
                messages: []
            });
        }
    }["useResearchSlice.useCallback[createThread]"], [
        activeWorkspace.id,
        updateActiveWorkspaceLocal,
        setActiveThreadId
    ]);
    const renameThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[renameThread]": (threadId, newTitle)=>{
            const clean = newTitle.trim();
            if (!clean) return;
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[renameThread]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[renameThread]": (t)=>t.id === threadId ? {
                                    ...t,
                                    title: clean
                                } : t
                        }["useResearchSlice.useCallback[renameThread]"])
                    })
            }["useResearchSlice.useCallback[renameThread]"]);
            const target = activeWorkspace.threads.find({
                "useResearchSlice.useCallback[renameThread].target": (t)=>t.id === threadId
            }["useResearchSlice.useCallback[renameThread].target"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                id: threadId,
                workspaceId: activeWorkspace.id,
                title: clean,
                messages: (target === null || target === void 0 ? void 0 : target.messages) || []
            });
        }
    }["useResearchSlice.useCallback[renameThread]"], [
        activeWorkspace.id,
        activeWorkspace.threads,
        updateActiveWorkspaceLocal
    ]);
    const deleteThread = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[deleteThread]": (threadId)=>{
            let replacementThread = null;
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[deleteThread]": (ws)=>{
                    const remaining = ws.threads.filter({
                        "useResearchSlice.useCallback[deleteThread].remaining": (t)=>t.id !== threadId
                    }["useResearchSlice.useCallback[deleteThread].remaining"]);
                    if (remaining.length === 0) {
                        replacementThread = {
                            id: "thr_".concat(Date.now().toString(36)),
                            title: "پژوهش جدید",
                            updatedAt: new Date().toISOString(),
                            mode: "grounded",
                            messages: []
                        };
                        remaining.push(replacementThread);
                    }
                    return {
                        ...ws,
                        threads: remaining
                    };
                }
            }["useResearchSlice.useCallback[deleteThread]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteThread(threadId).catch({
                "useResearchSlice.useCallback[deleteThread]": ()=>{}
            }["useResearchSlice.useCallback[deleteThread]"]);
            if (replacementThread) {
                const created = replacementThread;
                setActiveThreadId(created.id);
                void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                    id: created.id,
                    workspaceId: activeWorkspace.id,
                    title: created.title,
                    messages: []
                }).catch({
                    "useResearchSlice.useCallback[deleteThread]": ()=>{}
                }["useResearchSlice.useCallback[deleteThread]"]);
            }
        }
    }["useResearchSlice.useCallback[deleteThread]"], [
        activeWorkspace.id,
        setActiveThreadId,
        updateActiveWorkspaceLocal
    ]);
    const toggleThreadGlobalLibrary = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": (threadId, includeGlobal)=>{
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": (t)=>t.id === threadId ? {
                                    ...t,
                                    includeGlobalLibrary: includeGlobal
                                } : t
                        }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"])
                    })
            }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"]);
            const target = activeWorkspace.threads.find({
                "useResearchSlice.useCallback[toggleThreadGlobalLibrary].target": (t)=>t.id === threadId
            }["useResearchSlice.useCallback[toggleThreadGlobalLibrary].target"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].upsertThread({
                id: threadId,
                workspaceId: activeWorkspace.id,
                title: (target === null || target === void 0 ? void 0 : target.title) || "پژوهش",
                messages: (target === null || target === void 0 ? void 0 : target.messages) || [],
                includeGlobalLibrary: includeGlobal
            }).catch({
                "useResearchSlice.useCallback[toggleThreadGlobalLibrary]": ()=>{}
            }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"]);
        }
    }["useResearchSlice.useCallback[toggleThreadGlobalLibrary]"], [
        activeWorkspace.id,
        activeWorkspace.threads,
        updateActiveWorkspaceLocal
    ]);
    const stopGenerating = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[stopGenerating]": ()=>{
            var _abortRef_current;
            (_abortRef_current = abortRef.current) === null || _abortRef_current === void 0 ? void 0 : _abortRef_current.abort();
            abortRef.current = null;
            setIsSending(false);
            setStreamingStageLabel(null);
        }
    }["useResearchSlice.useCallback[stopGenerating]"], []);
    const sendMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[sendMessage]": async (query, options)=>{
            var _abortRef_current;
            const clean = query.trim();
            if (!clean) return;
            (_abortRef_current = abortRef.current) === null || _abortRef_current === void 0 ? void 0 : _abortRef_current.abort();
            const controller = new AbortController();
            abortRef.current = controller;
            const now = new Date().toISOString();
            const userMsgId = "msg_u_".concat(Date.now().toString(36));
            const assistantMsgId = "msg_a_".concat(Date.now().toString(36));
            const targetThreadId = effectiveThreadId;
            const existingThread = activeWorkspace.threads.find({
                "useResearchSlice.useCallback[sendMessage].existingThread": (t)=>t.id === targetThreadId
            }["useResearchSlice.useCallback[sendMessage].existingThread"]);
            var _existingThread_messages;
            const priorMessages = (_existingThread_messages = existingThread === null || existingThread === void 0 ? void 0 : existingThread.messages) !== null && _existingThread_messages !== void 0 ? _existingThread_messages : [];
            const historySource = (options === null || options === void 0 ? void 0 : options.replaceLastAssistant) ? priorMessages.slice(0, Math.max(0, priorMessages.length - 2)) : priorMessages;
            const historyPayload = historySource.filter({
                "useResearchSlice.useCallback[sendMessage].historyPayload": (m)=>(m.role === "user" || m.role === "assistant") && m.content.trim().length > 0
            }["useResearchSlice.useCallback[sendMessage].historyPayload"]).slice(-8).map({
                "useResearchSlice.useCallback[sendMessage].historyPayload": (m)=>({
                        role: m.role,
                        content: m.content.slice(0, 1200)
                    })
            }["useResearchSlice.useCallback[sendMessage].historyPayload"]);
            const userMessage = {
                id: userMsgId,
                role: "user",
                content: clean,
                createdAt: now,
                mode: (options === null || options === void 0 ? void 0 : options.mode) || "grounded",
                thinkingEnabled: options === null || options === void 0 ? void 0 : options.thinkingEnabled,
                attachedImageName: options === null || options === void 0 ? void 0 : options.attachedImageName,
                attachedImageDataUrl: options === null || options === void 0 ? void 0 : options.attachedImageDataUrl,
                mentionedDocIds: options === null || options === void 0 ? void 0 : options.mentionedDocIds,
                mentionedDocTitles: options === null || options === void 0 ? void 0 : options.mentionedDocTitles,
                mentionedFolderIds: options === null || options === void 0 ? void 0 : options.mentionedFolderIds,
                mentionedFolderPaths: options === null || options === void 0 ? void 0 : options.mentionedFolderPaths
            };
            const streamingPlaceholder = {
                id: assistantMsgId,
                role: "assistant",
                content: "",
                createdAt: now,
                mode: (options === null || options === void 0 ? void 0 : options.mode) || "grounded",
                engineLabel: "در حال پردازش مستند..."
            };
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[sendMessage]": (t)=>{
                                if (t.id !== targetThreadId) return t;
                                if (options === null || options === void 0 ? void 0 : options.replaceLastAssistant) {
                                    const trimmed = [
                                        ...t.messages
                                    ];
                                    if (trimmed.length > 0 && trimmed[trimmed.length - 1].role === "assistant") {
                                        trimmed.pop();
                                    }
                                    return {
                                        ...t,
                                        updatedAt: now,
                                        messages: [
                                            ...trimmed,
                                            streamingPlaceholder
                                        ]
                                    };
                                }
                                return {
                                    ...t,
                                    title: t.messages.length === 0 ? clean.slice(0, 48) : t.title,
                                    updatedAt: now,
                                    messages: [
                                        ...t.messages,
                                        userMessage,
                                        streamingPlaceholder
                                    ]
                                };
                            }
                        }["useResearchSlice.useCallback[sendMessage]"])
                    })
            }["useResearchSlice.useCallback[sendMessage]"]);
            setIsSending(true);
            setStreamingStageLabel("تحلیل پرسش و دامنه امنیتی");
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].streamResearch({
                    workspaceId: activeWorkspace.id,
                    threadId: targetThreadId,
                    query: clean,
                    mode: (options === null || options === void 0 ? void 0 : options.mode) || "grounded",
                    thinkingEnabled: Boolean(options === null || options === void 0 ? void 0 : options.thinkingEnabled),
                    attachedImageDataUrl: options === null || options === void 0 ? void 0 : options.attachedImageDataUrl,
                    history: historyPayload,
                    mentionedDocIds: (options === null || options === void 0 ? void 0 : options.mentionedDocIds) || [],
                    mentionedFolderIds: (options === null || options === void 0 ? void 0 : options.mentionedFolderIds) || [],
                    includeGlobalLibrary: globalEnabledInThread,
                    ragConfig,
                    airGapped
                }, {
                    "useResearchSlice.useCallback[sendMessage]": (ev)=>{
                        if (ev.event === "stage") {
                            const label = String(ev.data.label || ev.data.stage || "");
                            setStreamingStageLabel(label);
                            updateActiveWorkspaceLocal({
                                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                        ...ws,
                                        threads: ws.threads.map({
                                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                                    ...t,
                                                    messages: t.messages.map({
                                                        "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                                ...m,
                                                                thinkingSummary: label
                                                            } : m
                                                    }["useResearchSlice.useCallback[sendMessage]"])
                                                } : t
                                        }["useResearchSlice.useCallback[sendMessage]"])
                                    })
                            }["useResearchSlice.useCallback[sendMessage]"]);
                        } else if (ev.event === "token") {
                            const hasFullText = typeof ev.data.text === "string" && ev.data.text.length > 0;
                            const delta = typeof ev.data.delta === "string" ? ev.data.delta : "";
                            updateActiveWorkspaceLocal({
                                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                        ...ws,
                                        threads: ws.threads.map({
                                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                                    ...t,
                                                    messages: t.messages.map({
                                                        "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                                ...m,
                                                                content: hasFullText ? String(ev.data.text) : "".concat(m.content).concat(delta)
                                                            } : m
                                                    }["useResearchSlice.useCallback[sendMessage]"])
                                                } : t
                                        }["useResearchSlice.useCallback[sendMessage]"])
                                    })
                            }["useResearchSlice.useCallback[sendMessage]"]);
                        } else if (ev.event === "result") {
                            const rawCitations = Array.isArray(ev.data.citations) ? ev.data.citations : [];
                            const normalizedCitations = rawCitations.map({
                                "useResearchSlice.useCallback[sendMessage].normalizedCitations": (hit, idx)=>({
                                        ...hit,
                                        index: typeof hit.index === "number" && hit.index > 0 ? hit.index : idx + 1,
                                        pageLabel: hit.pageLabel || "صفحه ۱",
                                        sourceOrigin: hit.sourceOrigin || "workspace"
                                    })
                            }["useResearchSlice.useCallback[sendMessage].normalizedCitations"]);
                            const mathComputations = Array.isArray(ev.data.mathComputations) ? ev.data.mathComputations : undefined;
                            const graphPaths = Array.isArray(ev.data.graphPaths) ? ev.data.graphPaths : undefined;
                            const hopCount = typeof ev.data.hopCount === "number" ? ev.data.hopCount : undefined;
                            const numericWarning = typeof ev.data.numericWarning === "string" && ev.data.numericWarning.trim() ? ev.data.numericWarning : undefined;
                            updateActiveWorkspaceLocal({
                                "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                        ...ws,
                                        threads: ws.threads.map({
                                            "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                                    ...t,
                                                    messages: t.messages.map({
                                                        "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                                ...m,
                                                                content: String(ev.data.content || m.content),
                                                                citations: normalizedCitations,
                                                                agentSteps: ev.data.agentSteps || [],
                                                                engineLabel: String(ev.data.engineLabel || "Lenz V2 Hybrid RAG"),
                                                                abstained: Boolean(ev.data.abstained),
                                                                abstentionReason: ev.data.abstentionReason ? String(ev.data.abstentionReason) : undefined,
                                                                mathComputations,
                                                                numericAudit: ev.data.numericAudit,
                                                                numericWarning,
                                                                graphPaths,
                                                                hopCount,
                                                                queryPlan: ev.data.queryPlan,
                                                                multiHopTrace: ev.data.multiHopTrace,
                                                                ragProfile: ragConfig.profile
                                                            } : m
                                                    }["useResearchSlice.useCallback[sendMessage]"])
                                                } : t
                                        }["useResearchSlice.useCallback[sendMessage]"])
                                    })
                            }["useResearchSlice.useCallback[sendMessage]"]);
                        } else if (ev.event === "error") {
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(String(ev.data.error || "خطا در اجرای جریان پژوهش."));
                        }
                    }
                }["useResearchSlice.useCallback[sendMessage]"], controller.signal);
            } catch (err) {
                if (err.name !== "AbortError") {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ارسال پرسش پژوهشی ناموفق بود.");
                    updateActiveWorkspaceLocal({
                        "useResearchSlice.useCallback[sendMessage]": (ws)=>({
                                ...ws,
                                threads: ws.threads.map({
                                    "useResearchSlice.useCallback[sendMessage]": (t)=>t.id === targetThreadId ? {
                                            ...t,
                                            messages: t.messages.map({
                                                "useResearchSlice.useCallback[sendMessage]": (m)=>m.id === assistantMsgId ? {
                                                        ...m,
                                                        content: m.content || "دریافت پاسخ از هسته پژوهش ناموفق بود. لطفاً مجدداً تلاش کنید."
                                                    } : m
                                            }["useResearchSlice.useCallback[sendMessage]"])
                                        } : t
                                }["useResearchSlice.useCallback[sendMessage]"])
                            })
                    }["useResearchSlice.useCallback[sendMessage]"]);
                }
            } finally{
                setIsSending(false);
                setStreamingStageLabel(null);
                abortRef.current = null;
            }
        }
    }["useResearchSlice.useCallback[sendMessage]"], [
        activeWorkspace.id,
        activeWorkspace.threads,
        effectiveThreadId,
        globalEnabledInThread,
        ragConfig,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const retryLastMessage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[retryLastMessage]": async ()=>{
            const thread = activeWorkspace.threads.find({
                "useResearchSlice.useCallback[retryLastMessage].thread": (t)=>t.id === effectiveThreadId
            }["useResearchSlice.useCallback[retryLastMessage].thread"]);
            if (!thread) return;
            const lastUser = [
                ...thread.messages
            ].reverse().find({
                "useResearchSlice.useCallback[retryLastMessage].lastUser": (m)=>m.role === "user"
            }["useResearchSlice.useCallback[retryLastMessage].lastUser"]);
            if (lastUser) {
                await sendMessage(lastUser.content, {
                    mode: lastUser.mode,
                    thinkingEnabled: lastUser.thinkingEnabled,
                    attachedImageName: lastUser.attachedImageName,
                    attachedImageDataUrl: lastUser.attachedImageDataUrl,
                    mentionedDocIds: lastUser.mentionedDocIds,
                    mentionedDocTitles: lastUser.mentionedDocTitles,
                    mentionedFolderIds: lastUser.mentionedFolderIds,
                    mentionedFolderPaths: lastUser.mentionedFolderPaths,
                    replaceLastAssistant: true
                });
            }
        }
    }["useResearchSlice.useCallback[retryLastMessage]"], [
        activeWorkspace.threads,
        effectiveThreadId,
        sendMessage
    ]);
    const decideAgentStep = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useResearchSlice.useCallback[decideAgentStep]": (messageId, stepId, decision)=>{
            updateActiveWorkspaceLocal({
                "useResearchSlice.useCallback[decideAgentStep]": (ws)=>({
                        ...ws,
                        threads: ws.threads.map({
                            "useResearchSlice.useCallback[decideAgentStep]": (t)=>({
                                    ...t,
                                    messages: t.messages.map({
                                        "useResearchSlice.useCallback[decideAgentStep]": (m)=>{
                                            var _m_agentSteps;
                                            return m.id === messageId ? {
                                                ...m,
                                                agentSteps: (_m_agentSteps = m.agentSteps) === null || _m_agentSteps === void 0 ? void 0 : _m_agentSteps.map({
                                                    "useResearchSlice.useCallback[decideAgentStep]": (s)=>s.id === stepId ? {
                                                            ...s,
                                                            status: decision
                                                        } : s
                                                }["useResearchSlice.useCallback[decideAgentStep]"])
                                            } : m;
                                        }
                                    }["useResearchSlice.useCallback[decideAgentStep]"])
                                })
                        }["useResearchSlice.useCallback[decideAgentStep]"])
                    })
            }["useResearchSlice.useCallback[decideAgentStep]"]);
        }
    }["useResearchSlice.useCallback[decideAgentStep]"], [
        updateActiveWorkspaceLocal
    ]);
    return {
        isSending,
        streamingStageLabel,
        createThread,
        renameThread,
        deleteThread,
        toggleThreadGlobalLibrary,
        sendMessage,
        stopGenerating,
        retryLastMessage,
        decideAgentStep
    };
}
_s(useResearchSlice, "4ri1l3gFqWR3wQMpk15vAQGGaWU=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-settings-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useSettingsSlice",
    ()=>useSettingsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function useSettingsSlice(userUid) {
    _s();
    const [airGapped, setAirGapped] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [selectedModelsBySlot, setSelectedModelsBySlot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        ...__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_SELECTED_MODELS"]
    });
    const [searxUrl, setSearxUrlState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("http://127.0.0.1:8080");
    const [officeSupportEnabled, setOfficeSupportState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [reduceMotion, setReduceMotionState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("system");
    const [ragConfig, setRagConfig] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "useSettingsSlice.useState": ()=>JSON.parse(JSON.stringify(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"]))
    }["useSettingsSlice.useState"]);
    const [egressHosts, setEgressHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_EGRESS_HOSTS"]);
    const [serverCeilingHosts, setServerCeilingHosts] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [connections, setConnections] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_CONNECTIONS"]);
    const [testingConnectionId, setTestingConnectionId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jobPacks, setJobPacks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_JOB_PACKS"].map({
        "useSettingsSlice.useState": (p)=>({
                ...p,
                enabled: true
            })
    }["useSettingsSlice.useState"]));
    const [mcpServers, setMcpServers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["INITIAL_PLUGINS"].map({
        "useSettingsSlice.useState": (p)=>({
                ...p,
                url: p.url || "http://127.0.0.1:8787/mcp",
                status: p.verified ? "connected" : "untested",
                discoveredTools: [],
                lastSyncedAt: null,
                lastError: null
            })
    }["useSettingsSlice.useState"]));
    const [syncingMcpId, setSyncingMcpId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [systemStatus, setSystemStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [lastEvalReport, setLastEvalReport] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isProbingEmbedding, setIsProbingEmbedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isReembedding, setIsReembedding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningEval, setIsRunningEval] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSettingsSlice.useEffect": ()=>{
            if (!userUid) return;
            let cancelled = false;
            const hydrate = {
                "useSettingsSlice.useEffect.hydrate": async ()=>{
                    const [settingsRes, packsRes, mcpRes, connRes, sysRes] = await Promise.allSettled([
                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getSettings(),
                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listJobPacks(),
                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listMcpServers(),
                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listConnections(),
                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getSystemStatus()
                    ]);
                    if (cancelled) return;
                    if (settingsRes.status === "fulfilled" && settingsRes.value) {
                        const s = settingsRes.value.settings;
                        if (s) {
                            if (typeof s.airGapped === "boolean") setAirGapped(s.airGapped);
                            if (s.selectedModelsBySlot) setSelectedModelsBySlot(s.selectedModelsBySlot);
                            if (typeof s.searxUrl === "string") setSearxUrlState(s.searxUrl);
                            if (typeof s.officeSupportEnabled === "boolean") setOfficeSupportState(s.officeSupportEnabled);
                            if (s.reduceMotion) setReduceMotionState(s.reduceMotion);
                            if (s.ragConfig) setRagConfig(s.ragConfig);
                        }
                        if (Array.isArray(settingsRes.value.egressHosts)) setEgressHosts(settingsRes.value.egressHosts);
                        if (Array.isArray(settingsRes.value.serverCeilingHosts)) {
                            setServerCeilingHosts(settingsRes.value.serverCeilingHosts);
                        }
                    }
                    if (packsRes.status === "fulfilled" && Array.isArray(packsRes.value.jobPacks)) {
                        setJobPacks(packsRes.value.jobPacks);
                    }
                    if (mcpRes.status === "fulfilled" && Array.isArray(mcpRes.value.servers)) {
                        setMcpServers(mcpRes.value.servers);
                    }
                    if (connRes.status === "fulfilled" && Array.isArray(connRes.value.connections)) {
                        setConnections(connRes.value.connections);
                    }
                    if (sysRes.status === "fulfilled" && sysRes.value) {
                        setSystemStatus(sysRes.value);
                    }
                }
            }["useSettingsSlice.useEffect.hydrate"];
            void hydrate();
            return ({
                "useSettingsSlice.useEffect": ()=>{
                    cancelled = true;
                }
            })["useSettingsSlice.useEffect"];
        }
    }["useSettingsSlice.useEffect"], [
        userUid
    ]);
    const toggleAirGapped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleAirGapped]": (enabled)=>{
            setAirGapped(enabled);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                airGapped: enabled
            }).catch({
                "useSettingsSlice.useCallback[toggleAirGapped]": ()=>{
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("ذخیره وضعیت حالت ایزوله ناموفق بود.");
                }
            }["useSettingsSlice.useCallback[toggleAirGapped]"]);
        }
    }["useSettingsSlice.useCallback[toggleAirGapped]"], []);
    const selectModelForSlot = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[selectModelForSlot]": (slot, modelId)=>{
            setSelectedModelsBySlot({
                "useSettingsSlice.useCallback[selectModelForSlot]": (prev)=>{
                    const next = {
                        ...prev,
                        [slot]: modelId
                    };
                    void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                        selectedModelsBySlot: next
                    }).catch({
                        "useSettingsSlice.useCallback[selectModelForSlot]": ()=>{
                            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("ذخیره انتخاب مدل ناموفق بود.");
                        }
                    }["useSettingsSlice.useCallback[selectModelForSlot]"]);
                    return next;
                }
            }["useSettingsSlice.useCallback[selectModelForSlot]"]);
        }
    }["useSettingsSlice.useCallback[selectModelForSlot]"], []);
    const setSearxUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setSearxUrl]": (url)=>{
            setSearxUrlState(url);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                searxUrl: url
            }).catch({
                "useSettingsSlice.useCallback[setSearxUrl]": ()=>{}
            }["useSettingsSlice.useCallback[setSearxUrl]"]);
        }
    }["useSettingsSlice.useCallback[setSearxUrl]"], []);
    const setOfficeSupportEnabled = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setOfficeSupportEnabled]": (enabled)=>{
            setOfficeSupportState(enabled);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                officeSupportEnabled: enabled
            }).catch({
                "useSettingsSlice.useCallback[setOfficeSupportEnabled]": ()=>{}
            }["useSettingsSlice.useCallback[setOfficeSupportEnabled]"]);
        }
    }["useSettingsSlice.useCallback[setOfficeSupportEnabled]"], []);
    const setReduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setReduceMotion]": (mode)=>{
            setReduceMotionState(mode);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                reduceMotion: mode
            }).catch({
                "useSettingsSlice.useCallback[setReduceMotion]": ()=>{}
            }["useSettingsSlice.useCallback[setReduceMotion]"]);
        }
    }["useSettingsSlice.useCallback[setReduceMotion]"], []);
    const updateRagConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[updateRagConfig]": (updater)=>{
            setRagConfig({
                "useSettingsSlice.useCallback[updateRagConfig]": (prev)=>{
                    const next = updater(prev);
                    void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateSettings({
                        ragConfig: next
                    }).catch({
                        "useSettingsSlice.useCallback[updateRagConfig]": ()=>{}
                    }["useSettingsSlice.useCallback[updateRagConfig]"]);
                    return next;
                }
            }["useSettingsSlice.useCallback[updateRagConfig]"]);
        }
    }["useSettingsSlice.useCallback[updateRagConfig]"], []);
    const setRagProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[setRagProfile]": (profile)=>{
            updateRagConfig({
                "useSettingsSlice.useCallback[setRagProfile]": (prev)=>({
                        ...prev,
                        profile
                    })
            }["useSettingsSlice.useCallback[setRagProfile]"]);
        }
    }["useSettingsSlice.useCallback[setRagProfile]"], [
        updateRagConfig
    ]);
    // Egress Allowlist CRUD
    const addEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[addEgressHost]": async (host, purpose)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].addEgressHost({
                    host,
                    purpose,
                    allowed: true
                });
                setEgressHosts(res.egressHosts);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("میزبان «".concat(host, "» به فهرست خروج شبکه مجاز اضافه شد."));
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "افزودن میزبان ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[addEgressHost]"], []);
    const toggleEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleEgressHost]": (id)=>{
            const target = egressHosts.find({
                "useSettingsSlice.useCallback[toggleEgressHost].target": (h)=>h.id === id
            }["useSettingsSlice.useCallback[toggleEgressHost].target"]);
            if (!target) return;
            const nextAllowed = !target.allowed;
            setEgressHosts({
                "useSettingsSlice.useCallback[toggleEgressHost]": (prev)=>prev.map({
                        "useSettingsSlice.useCallback[toggleEgressHost]": (h)=>h.id === id ? {
                                ...h,
                                allowed: nextAllowed
                            } : h
                    }["useSettingsSlice.useCallback[toggleEgressHost]"])
            }["useSettingsSlice.useCallback[toggleEgressHost]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateEgressHost(id, {
                allowed: nextAllowed
            }).then({
                "useSettingsSlice.useCallback[toggleEgressHost]": (res)=>setEgressHosts(res.egressHosts)
            }["useSettingsSlice.useCallback[toggleEgressHost]"]).catch({
                "useSettingsSlice.useCallback[toggleEgressHost]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("به‌روزرسانی فهرست خروج شبکه ناموفق بود.")
            }["useSettingsSlice.useCallback[toggleEgressHost]"]);
        }
    }["useSettingsSlice.useCallback[toggleEgressHost]"], [
        egressHosts
    ]);
    const deleteEgressHost = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deleteEgressHost]": async (id)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteEgressHost(id);
                setEgressHosts(res.egressHosts);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("قانون خروج شبکه حذف شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف قانون ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[deleteEgressHost]"], []);
    // Connections CRUD
    const addConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[addConnection]": (conn)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].addConnection(conn).then({
                "useSettingsSlice.useCallback[addConnection]": (res)=>{
                    setConnections(res.connections);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("اتصال «".concat(conn.name, "» ثبت شد."));
                }
            }["useSettingsSlice.useCallback[addConnection]"]).catch({
                "useSettingsSlice.useCallback[addConnection]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ثبت اتصال ناموفق بود.")
            }["useSettingsSlice.useCallback[addConnection]"]);
        }
    }["useSettingsSlice.useCallback[addConnection]"], []);
    const testConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[testConnection]": async (id)=>{
            const target = connections.find({
                "useSettingsSlice.useCallback[testConnection].target": (c)=>c.id === id
            }["useSettingsSlice.useCallback[testConnection].target"]);
            if (!target) return;
            setTestingConnectionId(id);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].testConnection({
                    baseUrl: target.baseUrl,
                    kind: target.kind,
                    airGapped
                });
                var _res_modelsCount;
                const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                    status: res.ok ? "connected" : "error",
                    modelsCount: (_res_modelsCount = res.modelsCount) !== null && _res_modelsCount !== void 0 ? _res_modelsCount : target.modelsCount
                });
                setConnections(updated.connections);
                if (res.ok) {
                    var _res_modelsCount1, _res_latencyMs;
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("اتصال «".concat(target.name, "» برقرار شد (").concat((_res_modelsCount1 = res.modelsCount) !== null && _res_modelsCount1 !== void 0 ? _res_modelsCount1 : 0, " مدل، ").concat((_res_latencyMs = res.latencyMs) !== null && _res_latencyMs !== void 0 ? _res_latencyMs : 0, "ms)."));
                } else {
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(res.error || "اتصال به «".concat(target.name, "» ناموفق بود."));
                }
            } catch (err) {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                    status: "error"
                }).catch({
                    "useSettingsSlice.useCallback[testConnection]": ()=>{}
                }["useSettingsSlice.useCallback[testConnection]"]);
                setConnections({
                    "useSettingsSlice.useCallback[testConnection]": (prev)=>prev.map({
                            "useSettingsSlice.useCallback[testConnection]": (c)=>c.id === id ? {
                                    ...c,
                                    status: "error"
                                } : c
                        }["useSettingsSlice.useCallback[testConnection]"])
                }["useSettingsSlice.useCallback[testConnection]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "آزمون اتصال ناموفق بود.");
            } finally{
                setTestingConnectionId(null);
            }
        }
    }["useSettingsSlice.useCallback[testConnection]"], [
        connections,
        airGapped
    ]);
    const toggleConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleConnection]": (id)=>{
            const target = connections.find({
                "useSettingsSlice.useCallback[toggleConnection].target": (c)=>c.id === id
            }["useSettingsSlice.useCallback[toggleConnection].target"]);
            if (!target) return;
            const next = !target.enabled;
            setConnections({
                "useSettingsSlice.useCallback[toggleConnection]": (prev)=>prev.map({
                        "useSettingsSlice.useCallback[toggleConnection]": (c)=>c.id === id ? {
                                ...c,
                                enabled: next
                            } : c
                    }["useSettingsSlice.useCallback[toggleConnection]"])
            }["useSettingsSlice.useCallback[toggleConnection]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateConnection(id, {
                enabled: next
            }).catch({
                "useSettingsSlice.useCallback[toggleConnection]": ()=>{}
            }["useSettingsSlice.useCallback[toggleConnection]"]);
        }
    }["useSettingsSlice.useCallback[toggleConnection]"], [
        connections
    ]);
    const deleteConnection = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deleteConnection]": (id)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteConnection(id).then({
                "useSettingsSlice.useCallback[deleteConnection]": (res)=>{
                    setConnections(res.connections);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("اتصال API حذف شد.");
                }
            }["useSettingsSlice.useCallback[deleteConnection]"]).catch({
                "useSettingsSlice.useCallback[deleteConnection]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("حذف اتصال ناموفق بود.")
            }["useSettingsSlice.useCallback[deleteConnection]"]);
        }
    }["useSettingsSlice.useCallback[deleteConnection]"], []);
    // Job Packs CRUD + ZIP upload + export
    const importJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[importJobPack]": async (file)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].installJobPackZip(file);
                setJobPacks(res.jobPacks);
                const message = "بسته کاری «".concat(res.jobPack.name, "» نصب و فعال شد.");
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(message);
                return {
                    ok: true,
                    message
                };
            } catch (err) {
                const message = err instanceof Error ? err.message : "نصب بسته کاری ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(message);
                return {
                    ok: false,
                    message
                };
            }
        }
    }["useSettingsSlice.useCallback[importJobPack]"], []);
    const toggleJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[toggleJobPack]": async (id)=>{
            const target = jobPacks.find({
                "useSettingsSlice.useCallback[toggleJobPack].target": (p)=>p.id === id
            }["useSettingsSlice.useCallback[toggleJobPack].target"]);
            if (!target) return;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].toggleJobPack(id, !target.enabled);
                setJobPacks(res.jobPacks);
            } catch (e) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("تغییر وضعیت بسته کاری ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[toggleJobPack]"], [
        jobPacks
    ]);
    const deleteJobPack = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deleteJobPack]": async (id)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteJobPack(id);
                setJobPacks(res.jobPacks);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("بسته کاری حذف شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف بسته کاری ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[deleteJobPack]"], []);
    // MCP Servers CRUD + sync-tools + invoke
    const addCustomPlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[addCustomPlugin]": (name, url, description)=>{
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].addMcpServer({
                name,
                url,
                description
            }).then({
                "useSettingsSlice.useCallback[addCustomPlugin]": (res)=>{
                    setMcpServers(res.servers);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("سرور MCP «".concat(name, "» ثبت شد."));
                }
            }["useSettingsSlice.useCallback[addCustomPlugin]"]).catch({
                "useSettingsSlice.useCallback[addCustomPlugin]": (err)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "افزودن سرور MCP ناموفق بود.")
            }["useSettingsSlice.useCallback[addCustomPlugin]"]);
        }
    }["useSettingsSlice.useCallback[addCustomPlugin]"], []);
    const togglePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[togglePlugin]": (id)=>{
            const target = mcpServers.find({
                "useSettingsSlice.useCallback[togglePlugin].target": (p)=>p.id === id
            }["useSettingsSlice.useCallback[togglePlugin].target"]);
            if (!target) return;
            const next = !target.enabled;
            setMcpServers({
                "useSettingsSlice.useCallback[togglePlugin]": (prev)=>prev.map({
                        "useSettingsSlice.useCallback[togglePlugin]": (p)=>p.id === id ? {
                                ...p,
                                enabled: next
                            } : p
                    }["useSettingsSlice.useCallback[togglePlugin]"])
            }["useSettingsSlice.useCallback[togglePlugin]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].toggleMcpServer(id, next).catch({
                "useSettingsSlice.useCallback[togglePlugin]": ()=>{}
            }["useSettingsSlice.useCallback[togglePlugin]"]);
        }
    }["useSettingsSlice.useCallback[togglePlugin]"], [
        mcpServers
    ]);
    const deletePlugin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[deletePlugin]": async (id)=>{
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteMcpServer(id);
                setMcpServers(res.servers);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سرور MCP حذف شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "حذف سرور MCP ناموفق بود.");
            }
        }
    }["useSettingsSlice.useCallback[deletePlugin]"], []);
    const syncPluginTools = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[syncPluginTools]": async (id)=>{
            setSyncingMcpId(id);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].syncMcpServerTools(id);
                setMcpServers({
                    "useSettingsSlice.useCallback[syncPluginTools]": (prev)=>prev.map({
                            "useSettingsSlice.useCallback[syncPluginTools]": (p)=>p.id === id ? res.server : p
                        }["useSettingsSlice.useCallback[syncPluginTools]"])
                }["useSettingsSlice.useCallback[syncPluginTools]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("".concat(res.tools.length, " ابزار از سرور MCP همگام‌سازی شد."));
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "همگام‌سازی ابزارهای MCP ناموفق بود.");
            } finally{
                setSyncingMcpId(null);
            }
        }
    }["useSettingsSlice.useCallback[syncPluginTools]"], []);
    const checkSystemUpdates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[checkSystemUpdates]": async ()=>{
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].getSystemStatus();
            setSystemStatus(res);
            return res;
        }
    }["useSettingsSlice.useCallback[checkSystemUpdates]"], []);
    const probeEmbeddingEndpointAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[probeEmbeddingEndpointAction]": async (draft)=>{
            setIsProbingEmbedding(true);
            try {
                return await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].probeEmbedding({
                    ...draft,
                    airGapped
                });
            } finally{
                setIsProbingEmbedding(false);
            }
        }
    }["useSettingsSlice.useCallback[probeEmbeddingEndpointAction]"], [
        airGapped
    ]);
    const buildAndActivateEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]": async (draft)=>{
            setIsReembedding(true);
            try {
                const newIdxId = "idx_".concat(Date.now().toString(36));
                const activated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].activateEmbeddingIndex({
                    indexId: newIdxId,
                    label: draft.label,
                    runnerKind: draft.runnerKind,
                    baseUrl: draft.baseUrl,
                    modelId: draft.modelId,
                    dimensions: draft.dimensions,
                    sendDimensionsParam: draft.sendDimensionsParam,
                    cosineFloor: draft.cosineFloor,
                    queryPrefix: draft.queryPrefix,
                    documentPrefix: draft.documentPrefix,
                    maxTokens: draft.maxTokens
                });
                updateRagConfig({
                    "useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]": (prev)=>({
                            ...prev,
                            activeIndexId: activated.activeIndexId || newIdxId,
                            embeddingIndexes: Array.isArray(activated.indexes) && activated.indexes.length > 0 ? activated.indexes : [
                                ...prev.embeddingIndexes.map({
                                    "useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]": (idx)=>({
                                            ...idx,
                                            state: "retired"
                                        })
                                }["useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]"]),
                                {
                                    ...draft,
                                    id: newIdxId,
                                    semanticWeight: 0.65,
                                    state: "active",
                                    chunkCount: 0,
                                    createdAt: new Date().toISOString()
                                }
                            ]
                        })
                }["useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نمایه برداری «".concat(draft.label, "» فعال شد."));
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ساخت یا فعال‌سازی نمایه برداری ناموفق بود.");
            } finally{
                setIsReembedding(false);
            }
        }
    }["useSettingsSlice.useCallback[buildAndActivateEmbeddingIndex]"], [
        updateRagConfig
    ]);
    const activateExistingEmbeddingIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (indexId)=>{
            const target = ragConfig.embeddingIndexes.find({
                "useSettingsSlice.useCallback[activateExistingEmbeddingIndex].target": (idx)=>idx.id === indexId
            }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex].target"]);
            setIsReembedding(true);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].activateEmbeddingIndex({
                indexId,
                label: target === null || target === void 0 ? void 0 : target.label,
                runnerKind: target === null || target === void 0 ? void 0 : target.runnerKind,
                baseUrl: target === null || target === void 0 ? void 0 : target.baseUrl,
                modelId: target === null || target === void 0 ? void 0 : target.modelId,
                dimensions: target === null || target === void 0 ? void 0 : target.dimensions,
                cosineFloor: target === null || target === void 0 ? void 0 : target.cosineFloor,
                queryPrefix: target === null || target === void 0 ? void 0 : target.queryPrefix,
                documentPrefix: target === null || target === void 0 ? void 0 : target.documentPrefix,
                maxTokens: target === null || target === void 0 ? void 0 : target.maxTokens
            }).then({
                "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (activated)=>{
                    updateRagConfig({
                        "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (prev)=>({
                                ...prev,
                                activeIndexId: activated.activeIndexId || indexId,
                                embeddingIndexes: Array.isArray(activated.indexes) && activated.indexes.length > 0 ? activated.indexes : prev.embeddingIndexes.map({
                                    "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (idx)=>({
                                            ...idx,
                                            state: idx.id === indexId ? "active" : "retired"
                                        })
                                }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"])
                            })
                    }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"]);
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نمایه برداری فعال تغییر یافت.");
                }
            }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"]).catch({
                "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": (err)=>{
                    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تغییر نمایه برداری فعال ناموفق بود.");
                }
            }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"]).finally({
                "useSettingsSlice.useCallback[activateExistingEmbeddingIndex]": ()=>{
                    setIsReembedding(false);
                }
            }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"]);
        }
    }["useSettingsSlice.useCallback[activateExistingEmbeddingIndex]"], [
        ragConfig.embeddingIndexes,
        updateRagConfig
    ]);
    const runPersianEvalAction = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useSettingsSlice.useCallback[runPersianEvalAction]": async ()=>{
            setIsRunningEval(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].runEval(ragConfig.profile);
                setLastEvalReport(res.report);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("ارزیابی فارسی با امتیاز ".concat(res.report.overallScore, " از ۱۰۰ تکمیل شد."));
                return res.report;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "اجرای ارزیابی فارسی ناموفق بود.");
                return null;
            } finally{
                setIsRunningEval(false);
            }
        }
    }["useSettingsSlice.useCallback[runPersianEvalAction]"], [
        ragConfig.profile
    ]);
    return {
        airGapped,
        toggleAirGapped,
        selectedModelsBySlot,
        selectModelForSlot,
        searxUrl,
        setSearxUrl,
        officeSupportEnabled,
        setOfficeSupportEnabled,
        reduceMotion,
        setReduceMotion,
        ragConfig,
        updateRagConfig,
        setRagProfile,
        egressHosts,
        serverCeilingHosts,
        addEgressHost,
        toggleEgressHost,
        deleteEgressHost,
        connections,
        addConnection,
        testConnection,
        testingConnectionId,
        toggleConnection,
        deleteConnection,
        jobPacks,
        importJobPack,
        toggleJobPack,
        deleteJobPack,
        plugins: mcpServers,
        syncingMcpId,
        togglePlugin,
        addCustomPlugin,
        deletePlugin,
        syncPluginTools,
        systemStatus,
        checkSystemUpdates,
        probeEmbeddingEndpointAction,
        buildAndActivateEmbeddingIndex,
        activateExistingEmbeddingIndex,
        runPersianEvalAction,
        lastEvalReport,
        isProbingEmbedding,
        isReembedding,
        isRunningEval
    };
}
_s(useSettingsSlice, "RWI/YPXduIJsJ0tky/H0r3+KKng=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/hooks/use-studio-tools-slice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useStudioToolsSlice",
    ()=>useStudioToolsSlice
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useStudioToolsSlice(param) {
    let { activeWorkspace, airGapped, updateActiveWorkspaceLocal } = param;
    _s();
    const [isGeneratingArtifact, setIsGeneratingArtifact] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isAnalyzingRedline, setIsAnalyzingRedline] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isRunningQuestionnaire, setIsRunningQuestionnaire] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const generateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[generateArtifact]": async (kind, title)=>{
            setIsGeneratingArtifact(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].generateArtifact({
                    workspaceId: activeWorkspace.id,
                    kind,
                    title: title.trim() || "خروجی ".concat(kind),
                    airGapped
                });
                updateActiveWorkspaceLocal({
                    "useStudioToolsSlice.useCallback[generateArtifact]": (ws)=>({
                            ...ws,
                            artifacts: [
                                res.artifact,
                                ...ws.artifacts
                            ]
                        })
                }["useStudioToolsSlice.useCallback[generateArtifact]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("خروجی «".concat(res.artifact.title, "» در کارگاه تولید ساخته شد."));
                return res.artifact;
            } catch (err) {
                const msg = err instanceof Error ? err.message : "تولید خروجی کارگاه ناموفق بود.";
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(msg);
                throw err;
            } finally{
                setIsGeneratingArtifact(false);
            }
        }
    }["useStudioToolsSlice.useCallback[generateArtifact]"], [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const regenerateArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[regenerateArtifact]": async (artifact)=>{
            return generateArtifact(artifact.kind, artifact.title);
        }
    }["useStudioToolsSlice.useCallback[regenerateArtifact]"], [
        generateArtifact
    ]);
    const renameArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[renameArtifact]": (artifactId, newTitle)=>{
            const clean = newTitle.trim();
            if (!clean) return;
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[renameArtifact]": (ws)=>({
                        ...ws,
                        artifacts: ws.artifacts.map({
                            "useStudioToolsSlice.useCallback[renameArtifact]": (a)=>a.id === artifactId ? {
                                    ...a,
                                    title: clean
                                } : a
                        }["useStudioToolsSlice.useCallback[renameArtifact]"])
                    })
            }["useStudioToolsSlice.useCallback[renameArtifact]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].renameArtifact(artifactId, clean).catch({
                "useStudioToolsSlice.useCallback[renameArtifact]": ()=>{}
            }["useStudioToolsSlice.useCallback[renameArtifact]"]);
        }
    }["useStudioToolsSlice.useCallback[renameArtifact]"], [
        updateActiveWorkspaceLocal
    ]);
    const deleteArtifact = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[deleteArtifact]": (artifactId)=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[deleteArtifact]": (ws)=>({
                        ...ws,
                        artifacts: ws.artifacts.filter({
                            "useStudioToolsSlice.useCallback[deleteArtifact]": (a)=>a.id !== artifactId
                        }["useStudioToolsSlice.useCallback[deleteArtifact]"])
                    })
            }["useStudioToolsSlice.useCallback[deleteArtifact]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].deleteArtifact(artifactId).then({
                "useStudioToolsSlice.useCallback[deleteArtifact]": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("خروجی کارگاه حذف شد.")
            }["useStudioToolsSlice.useCallback[deleteArtifact]"]).catch({
                "useStudioToolsSlice.useCallback[deleteArtifact]": ()=>{}
            }["useStudioToolsSlice.useCallback[deleteArtifact]"]);
        }
    }["useStudioToolsSlice.useCallback[deleteArtifact]"], [
        updateActiveWorkspaceLocal
    ]);
    const analyzeRedline = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[analyzeRedline]": async (contractDocId, playbookDocId)=>{
            setIsAnalyzingRedline(true);
            try {
                var _res_appliedJobPacks;
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].analyzeRedline({
                    workspaceId: activeWorkspace.id,
                    contractDocId,
                    playbookDocId,
                    airGapped
                });
                updateActiveWorkspaceLocal({
                    "useStudioToolsSlice.useCallback[analyzeRedline]": (ws)=>({
                            ...ws,
                            redlines: res.clauses
                        })
                }["useStudioToolsSlice.useCallback[analyzeRedline]"]);
                var _res_appliedJobPacks_length;
                const packCount = (_res_appliedJobPacks_length = (_res_appliedJobPacks = res.appliedJobPacks) === null || _res_appliedJobPacks === void 0 ? void 0 : _res_appliedJobPacks.length) !== null && _res_appliedJobPacks_length !== void 0 ? _res_appliedJobPacks_length : 0;
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(packCount > 0 ? "تحلیل قرارداد با اعمال ".concat(packCount, " بسته کاری فعال تکمیل شد.") : "تحلیل و پیشنهاد اصلاح بندهای قرارداد تکمیل شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تحلیل قرارداد ناموفق بود.");
            } finally{
                setIsAnalyzingRedline(false);
            }
        }
    }["useStudioToolsSlice.useCallback[analyzeRedline]"], [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const decideClause = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[decideClause]": (clauseId, decision, comment, internalNote)=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[decideClause]": (ws)=>({
                        ...ws,
                        redlines: ws.redlines.map({
                            "useStudioToolsSlice.useCallback[decideClause]": (c)=>c.id === clauseId ? {
                                    ...c,
                                    decision,
                                    comment: comment !== undefined ? comment : c.comment,
                                    internalNote: internalNote !== undefined ? internalNote : c.internalNote
                                } : c
                        }["useStudioToolsSlice.useCallback[decideClause]"])
                    })
            }["useStudioToolsSlice.useCallback[decideClause]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateRedlineClause(clauseId, {
                decision,
                comment,
                internalNote
            }).catch({
                "useStudioToolsSlice.useCallback[decideClause]": ()=>{}
            }["useStudioToolsSlice.useCallback[decideClause]"]);
        }
    }["useStudioToolsSlice.useCallback[decideClause]"], [
        updateActiveWorkspaceLocal
    ]);
    const resetRedlines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[resetRedlines]": ()=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[resetRedlines]": (ws)=>({
                        ...ws,
                        redlines: ws.redlines.map({
                            "useStudioToolsSlice.useCallback[resetRedlines]": (c)=>({
                                    ...c,
                                    decision: "pending"
                                })
                        }["useStudioToolsSlice.useCallback[resetRedlines]"])
                    })
            }["useStudioToolsSlice.useCallback[resetRedlines]"]);
            for (const c of activeWorkspace.redlines){
                void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateRedlineClause(c.id, {
                    decision: "pending"
                }).catch({
                    "useStudioToolsSlice.useCallback[resetRedlines]": ()=>{}
                }["useStudioToolsSlice.useCallback[resetRedlines]"]);
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("وضعیت تمام بندهای قرارداد به «در انتظار» بازنشانی شد.");
        }
    }["useStudioToolsSlice.useCallback[resetRedlines]"], [
        activeWorkspace.redlines,
        updateActiveWorkspaceLocal
    ]);
    const runQuestionnaire = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[runQuestionnaire]": async (questions)=>{
            setIsRunningQuestionnaire(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].runQuestionnaire({
                    workspaceId: activeWorkspace.id,
                    questions,
                    airGapped
                });
                updateActiveWorkspaceLocal({
                    "useStudioToolsSlice.useCallback[runQuestionnaire]": (ws)=>({
                            ...ws,
                            questionnaireRows: res.rows
                        })
                }["useStudioToolsSlice.useCallback[runQuestionnaire]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("پاسخ‌گویی مستند به پرسشنامه تکمیل شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "اجرای پرسشنامه ناموفق بود.");
            } finally{
                setIsRunningQuestionnaire(false);
            }
        }
    }["useStudioToolsSlice.useCallback[runQuestionnaire]"], [
        activeWorkspace.id,
        airGapped,
        updateActiveWorkspaceLocal
    ]);
    const toggleConfirmRow = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[toggleConfirmRow]": (rowId)=>{
            const target = activeWorkspace.questionnaireRows.find({
                "useStudioToolsSlice.useCallback[toggleConfirmRow].target": (r)=>r.id === rowId
            }["useStudioToolsSlice.useCallback[toggleConfirmRow].target"]);
            if (!target) return;
            const next = !target.confirmed;
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[toggleConfirmRow]": (ws)=>({
                        ...ws,
                        questionnaireRows: ws.questionnaireRows.map({
                            "useStudioToolsSlice.useCallback[toggleConfirmRow]": (r)=>r.id === rowId ? {
                                    ...r,
                                    confirmed: next,
                                    needsReview: !next
                                } : r
                        }["useStudioToolsSlice.useCallback[toggleConfirmRow]"])
                    })
            }["useStudioToolsSlice.useCallback[toggleConfirmRow]"]);
            void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateQuestionnaireRow(rowId, {
                confirmed: next,
                needsReview: !next
            }).catch({
                "useStudioToolsSlice.useCallback[toggleConfirmRow]": ()=>{}
            }["useStudioToolsSlice.useCallback[toggleConfirmRow]"]);
        }
    }["useStudioToolsSlice.useCallback[toggleConfirmRow]"], [
        activeWorkspace.questionnaireRows,
        updateActiveWorkspaceLocal
    ]);
    const confirmAllSuggestions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useStudioToolsSlice.useCallback[confirmAllSuggestions]": ()=>{
            updateActiveWorkspaceLocal({
                "useStudioToolsSlice.useCallback[confirmAllSuggestions]": (ws)=>({
                        ...ws,
                        questionnaireRows: ws.questionnaireRows.map({
                            "useStudioToolsSlice.useCallback[confirmAllSuggestions]": (r)=>({
                                    ...r,
                                    confirmed: true,
                                    needsReview: false
                                })
                        }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"])
                    })
            }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"]);
            for (const r of activeWorkspace.questionnaireRows){
                void __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateQuestionnaireRow(r.id, {
                    confirmed: true,
                    needsReview: false
                }).catch({
                    "useStudioToolsSlice.useCallback[confirmAllSuggestions]": ()=>{}
                }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"]);
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("تمام پاسخ‌های پیشنهادی پرسشنامه تأیید شدند.");
        }
    }["useStudioToolsSlice.useCallback[confirmAllSuggestions]"], [
        activeWorkspace.questionnaireRows,
        updateActiveWorkspaceLocal
    ]);
    return {
        isGeneratingArtifact,
        generateArtifact,
        regenerateArtifact,
        renameArtifact,
        deleteArtifact,
        isAnalyzingRedline,
        analyzeRedline,
        decideClause,
        resetRedlines,
        isRunningQuestionnaire,
        runQuestionnaire,
        toggleConfirmRow,
        confirmAllSuggestions
    };
}
_s(useStudioToolsSlice, "b2uW3WcIC5KWIJGgEhZRbe2V4Hw=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=components_workspace_hooks_e493f3e7._.js.map