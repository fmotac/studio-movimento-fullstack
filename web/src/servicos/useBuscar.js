import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// Busca dados da API e devolve os três estados: carregando, erro e dados
export function useBuscar(caminho) {
  const [estado, setEstado] = useState({ dados: null, erro: '', carregando: true })
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ativo = true
    api(caminho)
      .then((dados) => ativo && setEstado({ dados, erro: '', carregando: false }))
      .catch((e) => ativo && setEstado({ dados: null, erro: e.message, carregando: false }))
    return () => { ativo = false }
  }, [caminho, versao])

  const recarregar = useCallback(() => {
    setEstado((e) => ({ ...e, carregando: true, erro: '' }))
    setVersao((v) => v + 1)
  }, [])

  return { ...estado, recarregar }
}
