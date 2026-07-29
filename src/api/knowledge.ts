import { get, post, put, del, upload } from './request'
import type { KnowledgeBase, Document, ChunkStrategy, SearchResult } from '@/types/knowledge'

export async function fetchKnowledgeBases(): Promise<KnowledgeBase[]> {
  return get('/knowledge-bases')
}

export async function fetchKnowledgeBase(id: string): Promise<KnowledgeBase> {
  return get(`/knowledge-bases/${id}`)
}

export async function createKnowledgeBase(data: Partial<KnowledgeBase>): Promise<KnowledgeBase> {
  return post('/knowledge-bases', data)
}

export async function updateKnowledgeBase(id: string, data: Partial<KnowledgeBase>): Promise<void> {
  return put(`/knowledge-bases/${id}`, data)
}

export async function deleteKnowledgeBase(id: string): Promise<void> {
  return del(`/knowledge-bases/${id}`)
}

export async function fetchDocuments(knowledgeBaseId: string): Promise<Document[]> {
  return get(`/knowledge-bases/${knowledgeBaseId}/documents`)
}

export async function uploadDocument(knowledgeBaseId: string, file: File): Promise<Document> {
  const fd = new FormData()
  fd.append('file', file)
  return upload(`/knowledge-bases/${knowledgeBaseId}/documents`, fd)
}

export async function deleteDocument(knowledgeBaseId: string, docId: string): Promise<void> {
  return del(`/knowledge-bases/${knowledgeBaseId}/documents/${docId}`)
}

export async function reparseDocument(knowledgeBaseId: string, docId: string): Promise<void> {
  return post(`/knowledge-bases/${knowledgeBaseId}/documents/${docId}/reparse`)
}

export async function updateChunkStrategy(knowledgeBaseId: string, strategy: ChunkStrategy): Promise<void> {
  return put(`/knowledge-bases/${knowledgeBaseId}/strategy`, strategy)
}

export async function searchKnowledge(
  knowledgeBaseIds: string[],
  query: string,
  topK: number = 5,
): Promise<SearchResult[]> {
  return post('/knowledge/search', { knowledgeBaseIds, query, topK })
}

export async function testRetrieval(
  knowledgeBaseId: string,
  query: string,
  topK: number,
  hybrid: boolean,
): Promise<SearchResult[]> {
  return post('/knowledge/test-retrieval', { knowledgeBaseId, query, topK, hybrid })
}
