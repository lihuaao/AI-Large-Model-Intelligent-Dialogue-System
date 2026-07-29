import { Injectable, NotFoundException } from '@nestjs/common'

// 知识库实体类型
export interface KnowledgeBase {
  id: string; name: string; description: string; status: string; permission: string
  documentCount: number; vectorCount: number; embeddingModel: string
  chunkSize: number; chunkOverlap: number; createdAt: string; updatedAt: string
}

// 文档实体类型
export interface Document {
  id: string; knowledgeBaseId: string; name: string; type: string
  size: number; status: string; chunkCount: number; error?: string; progress: number; createdAt: string
}

@Injectable()
export class KnowledgeService {
  private bases: KnowledgeBase[] = []
  private documents: Document[] = []
  private counter = 0

  private generateId(): string { return String(++this.counter) }

  // 获取知识库列表
  async getBases(): Promise<KnowledgeBase[]> { return this.bases }

  // 获取单个知识库详情
  async getBase(id: string): Promise<KnowledgeBase> {
    const base = this.bases.find((b) => b.id === id)
    if (!base) throw new NotFoundException('知识库不存在')
    return base
  }

  // 创建知识库
  async createBase(body: { name: string; description?: string; permission?: string }): Promise<KnowledgeBase> {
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

  // 更新知识库
  async updateBase(id: string, body: any): Promise<KnowledgeBase> {
    const base = await this.getBase(id)
    Object.assign(base, body)
    return base
  }

  // 删除知识库（级联删除关联文档）
  async deleteBase(id: string): Promise<void> {
    this.bases = this.bases.filter((b) => b.id !== id)
    this.documents = this.documents.filter((d) => d.knowledgeBaseId !== id)
  }

  // 获取知识库下的文档列表
  async getDocuments(knowledgeBaseId: string): Promise<Document[]> {
    return this.documents.filter((d) => d.knowledgeBaseId === knowledgeBaseId)
  }

  // 上传文档
  async uploadDocument(knowledgeBaseId: string, file: Express.Multer.File): Promise<Document> {
    await this.getBase(knowledgeBaseId)
    const doc: Document = {
      id: this.generateId(), knowledgeBaseId,
      name: file.originalname, type: file.mimetype,
      size: file.size, status: 'parsing', chunkCount: 0,
      progress: 0, createdAt: new Date().toISOString(),
    }
    this.documents.push(doc)

    // 模拟异步解析过程
    setTimeout(() => {
      doc.status = 'ready'
      doc.chunkCount = Math.ceil(file.size / 512)
      doc.progress = 100
      const base = this.bases.find((b) => b.id === knowledgeBaseId)
      if (base) { base.documentCount++; base.vectorCount += doc.chunkCount }
    }, 2000)

    return doc
  }

  // 删除文档
  async deleteDocument(knowledgeBaseId: string, docId: string): Promise<void> {
    this.documents = this.documents.filter((d) => d.id !== docId && d.knowledgeBaseId === knowledgeBaseId)
  }

  // 重新解析文档
  async reparseDocument(knowledgeBaseId: string, docId: string): Promise<void> {
    const doc = this.documents.find((d) => d.id === docId && d.knowledgeBaseId === knowledgeBaseId)
    if (doc) {
      doc.status = 'parsing'
      doc.progress = 0
      setTimeout(() => { doc.status = 'ready'; doc.progress = 100 }, 2000)
    }
  }

  // 更新解析策略
  async updateStrategy(knowledgeBaseId: string, body: any): Promise<void> {
    const base = await this.getBase(knowledgeBaseId)
    Object.assign(base, body)
  }

  // 知识库检索（召回 TopK 相关片段）
  async search(body: { knowledgeBaseIds: string[]; query: string; topK: number }): Promise<any[]> {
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

  // 检索效果测试接口
  async testRetrieval(body: { knowledgeBaseId: string; query: string; topK: number; hybrid: boolean }): Promise<any[]> {
    return this.search({ knowledgeBaseIds: [body.knowledgeBaseId], query: body.query, topK: body.topK })
  }
}
