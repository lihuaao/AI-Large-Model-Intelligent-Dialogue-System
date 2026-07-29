import { Injectable, NotFoundException } from '@nestjs/common'

interface KnowledgeBase {
  id: string; name: string; description: string; status: string; permission: string
  documentCount: number; vectorCount: number; embeddingModel: string
  chunkSize: number; chunkOverlap: number; createdAt: string; updatedAt: string
}

interface Document {
  id: string; knowledgeBaseId: string; name: string; type: string
  size: number; status: string; chunkCount: number; error?: string; progress: number; createdAt: string
}

@Injectable()
export class KnowledgeService {
  private bases: KnowledgeBase[] = []
  private documents: Document[] = []
  private counter = 0

  private generateId() { return String(++this.counter) }

  async getBases() { return this.bases }

  async getBase(id: string) {
    const base = this.bases.find((b) => b.id === id)
    if (!base) throw new NotFoundException('知识库不存在')
    return base
  }

  async createBase(body: { name: string; description?: string; permission?: string }) {
    const base: KnowledgeBase = {
      id: this.generateId(), name: body.name, description: body.description || '',
      status: 'ready', permission: body.permission || 'private',
      documentCount: 0, vectorCount: 0, embeddingModel: 'bge-large-zh',
      chunkSize: 512, chunkOverlap: 64,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    this.bases.push(base)
    return base
  }

  async updateBase(id: string, body: any) {
    const base = await this.getBase(id)
    Object.assign(base, body)
    return base
  }

  async deleteBase(id: string) {
    this.bases = this.bases.filter((b) => b.id !== id)
    this.documents = this.documents.filter((d) => d.knowledgeBaseId !== id)
  }

  async getDocuments(knowledgeBaseId: string) {
    return this.documents.filter((d) => d.knowledgeBaseId === knowledgeBaseId)
  }

  async uploadDocument(knowledgeBaseId: string, file: Express.Multer.File) {
    await this.getBase(knowledgeBaseId)
    const doc: Document = {
      id: this.generateId(), knowledgeBaseId,
      name: file.originalname, type: file.mimetype,
      size: file.size, status: 'parsing', chunkCount: 0,
      progress: 0, createdAt: new Date().toISOString(),
    }
    this.documents.push(doc)

    setTimeout(() => {
      doc.status = 'ready'
      doc.chunkCount = Math.ceil(file.size / 512)
      doc.progress = 100
      const base = this.bases.find((b) => b.id === knowledgeBaseId)
      if (base) { base.documentCount++; base.vectorCount += doc.chunkCount }
    }, 2000)

    return doc
  }

  async deleteDocument(knowledgeBaseId: string, docId: string) {
    this.documents = this.documents.filter((d) => d.id !== docId && d.knowledgeBaseId === knowledgeBaseId)
  }

  async reparseDocument(knowledgeBaseId: string, docId: string) {
    const doc = this.documents.find((d) => d.id === docId && d.knowledgeBaseId === knowledgeBaseId)
    if (doc) {
      doc.status = 'parsing'
      doc.progress = 0
      setTimeout(() => { doc.status = 'ready'; doc.progress = 100 }, 2000)
    }
  }

  async updateStrategy(knowledgeBaseId: string, body: any) {
    const base = await this.getBase(knowledgeBaseId)
    Object.assign(base, body)
  }

  async search(body: { knowledgeBaseIds: string[]; query: string; topK: number }) {
    return this.documents
      .filter((d) => body.knowledgeBaseIds.includes(d.knowledgeBaseId) && d.status === 'ready')
      .slice(0, body.topK)
      .map((d) => ({
        content: `文档「${d.name}」的内容片段摘要…`,
        documentName: d.name,
        score: Math.random() * 0.3 + 0.7,
        chunkId: d.id,
      }))
  }

  async testRetrieval(body: { knowledgeBaseId: string; query: string; topK: number; hybrid: boolean }) {
    return this.search({ knowledgeBaseIds: [body.knowledgeBaseId], query: body.query, topK: body.topK })
  }
}
