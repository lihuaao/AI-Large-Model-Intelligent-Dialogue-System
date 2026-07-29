export type KnowledgeStatus = 'parsing' | 'ready' | 'error'
export type DocumentStatus = 'pending' | 'parsing' | 'ready' | 'error'
export type KnowledgePermission = 'private' | 'team' | 'public'

export interface KnowledgeBase {
  id: string
  name: string
  description: string
  status: KnowledgeStatus
  permission: KnowledgePermission
  documentCount: number
  vectorCount: number
  embeddingModel: string
  chunkSize: number
  chunkOverlap: number
  createdAt: string
  updatedAt: string
}

export interface Document {
  id: string
  knowledgeBaseId: string
  name: string
  type: string
  size: number
  status: DocumentStatus
  chunkCount: number
  error?: string
  progress: number
  createdAt: string
}

export interface ChunkStrategy {
  chunkSize: number
  chunkOverlap: number
  embeddingModel: string
  enableOcr: boolean
}

export interface SearchResult {
  content: string
  documentName: string
  score: number
  chunkId: string
  page?: number
}
