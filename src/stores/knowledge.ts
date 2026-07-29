import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { KnowledgeBase, Document, SearchResult, ChunkStrategy } from '@/types/knowledge'
import * as knowledgeApi from '@/api/knowledge'

export const useKnowledgeStore = defineStore('knowledge', () => {
  const bases = ref<KnowledgeBase[]>([])
  const currentBase = ref<KnowledgeBase | null>(null)
  const documents = ref<Document[]>([])
  const searchResults = ref<SearchResult[]>([])
  const selectedBaseIds = ref<string[]>([])
  const loading = ref(false)

  async function loadBases() {
    bases.value = await knowledgeApi.fetchKnowledgeBases()
  }

  async function loadBase(id: string) {
    currentBase.value = await knowledgeApi.fetchKnowledgeBase(id)
  }

  async function createBase(data: Partial<KnowledgeBase>) {
    const base = await knowledgeApi.createKnowledgeBase(data)
    bases.value.unshift(base)
    return base
  }

  async function removeBase(id: string) {
    await knowledgeApi.deleteKnowledgeBase(id)
    bases.value = bases.value.filter((b) => b.id !== id)
  }

  async function loadDocuments(knowledgeBaseId: string) {
    documents.value = await knowledgeApi.fetchDocuments(knowledgeBaseId)
  }

  async function uploadDoc(knowledgeBaseId: string, file: File) {
    const doc = await knowledgeApi.uploadDocument(knowledgeBaseId, file)
    documents.value.unshift(doc)
    return doc
  }

  async function removeDoc(knowledgeBaseId: string, docId: string) {
    await knowledgeApi.deleteDocument(knowledgeBaseId, docId)
    documents.value = documents.value.filter((d) => d.id !== docId)
  }

  async function search(query: string, topK = 5) {
    if (!selectedBaseIds.value.length) return
    loading.value = true
    try {
      searchResults.value = await knowledgeApi.searchKnowledge(selectedBaseIds.value, query, topK)
    } finally {
      loading.value = false
    }
  }

  return {
    bases, currentBase, documents, searchResults, selectedBaseIds, loading,
    loadBases, loadBase, createBase, removeBase,
    loadDocuments, uploadDoc, removeDoc, search,
  }
})
