import { createContext, useContext, useState, useCallback } from 'react'

/**
 * RepoContext — holds the currently-analyzed repository's state.
 *
 * Shape:
 *   repo         — metadata from POST /api/repository/analyze (fast path)
 *   tree         — { tree, totalFiles, branch } from GET /api/repository/:owner/:repo/tree
 *   analysis     — full AnalysisResult from POST /api/repository/analyze-full (or /architecture)
 *   architecture — ArchitectureJSON from POST /api/repository/architecture
 *   diagrams     — Mermaid diagram sources { systemOverview, frontendArch, ... }
 *   loading      — boolean
 *   error        — string | null
 */
const RepoContext = createContext(null)

export function RepoProvider({ children }) {
  const [repo,         setRepo]         = useState(null)
  const [tree,         setTree]         = useState(null)
  const [analysis,     setAnalysis]     = useState(null)
  const [architecture, setArchitecture] = useState(null)
  const [diagrams,     setDiagrams]     = useState(null)
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState(null)

  const setRepoData = useCallback((metadata) => {
    setRepo(metadata)
    setTree(null)
    setError(null)
  }, [])

  const setTreeData = useCallback((treeData) => {
    setTree(treeData)
  }, [])

  const setAnalysisData = useCallback((analysisResult) => {
    setAnalysis(analysisResult)
    // also sync repo metadata from analysis if repo not yet set
    if (analysisResult?.repository) {
      setRepo((prev) => prev || analysisResult.repository)
    }
  }, [])

  const setArchitectureData = useCallback(({ analysis: a, architecture: arch, diagrams: d }) => {
    if (a)    setAnalysis(a)
    if (arch) setArchitecture(arch)
    if (d)    setDiagrams(d)
    if (a?.repository) {
      setRepo((prev) => prev || a.repository)
    }
  }, [])

  const setRepoError = useCallback((msg) => {
    setError(msg)
  }, [])

  const clearRepo = useCallback(() => {
    setRepo(null)
    setTree(null)
    setAnalysis(null)
    setArchitecture(null)
    setDiagrams(null)
    setError(null)
  }, [])

  return (
    <RepoContext.Provider value={{
      repo, tree, analysis, architecture, diagrams,
      loading, error,
      setRepo: setRepoData,
      setTree: setTreeData,
      setAnalysis: setAnalysisData,
      setArchitecture: setArchitectureData,
      setLoading,
      setError: setRepoError,
      clearRepo,
    }}>
      {children}
    </RepoContext.Provider>
  )
}

export function useRepo() {
  const ctx = useContext(RepoContext)
  if (!ctx) throw new Error('useRepo must be used inside <RepoProvider>')
  return ctx
}
