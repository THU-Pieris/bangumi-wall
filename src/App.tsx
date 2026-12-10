import { useEffect, useState } from 'react'
import './App.css'
import type { Params, Subject } from './types'
import { getSubjects } from './api'
import Wall from './Wall'
import { useHash } from './hooks/useHash'

const defaultParams: Params = {
  username: 'sai',
  subjectTypes: ['all'],
  collectionTypes: ['all'],
  aspectRatio: 2 / 3,
}

function App() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const params = useHash(defaultParams)

  useEffect(
    () => {
      let cancelled = false;

      (async () => {
        const subjects = await getSubjects(params)
        if (!cancelled) {
          setSubjects(subjects)
        }
      })()

      return () => {
        cancelled = true
      }
    },
    [params]
  )

  return (
    <>
      <Wall subjects={subjects} params={params} />
      <div className="safe-zone-overlay">
        <div className="safe-zone-band top" />
        <div className="safe-zone-band right" />
        <div className="safe-zone-band bottom" />
        <div className="safe-zone-band left" />
      </div>
    </>
  )
}

export default App
