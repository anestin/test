import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/index.js'
import Dossier from '../../components/Dossier.jsx'
import { Button, Input } from '../../components/ui.jsx'
export default function Verify() {
  const { code: c } = useParams(); const [code, setCode] = useState(c || ''); const [res, setRes] = useState(undefined); const go = useNavigate()
  useEffect(() => { if (c) api.action('verifyCode', { code: c }).then(setRes) }, [c])
  return <div className="mx-auto max-w-xl px-4 py-14"><h1 className="mb-4 text-4xl font-extrabold">Verify a dossier</h1>
    <form className="mb-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); go(`/verify/${code.trim()}`) }}><Input aria-label="Verification code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="KORI-XXXX-XXXX" /><Button type="submit">Verify</Button></form>
    {res === null && <p role="alert" className="text-danger">No dossier matches that code.</p>}{res && <Dossier data={res} />}</div>
}
