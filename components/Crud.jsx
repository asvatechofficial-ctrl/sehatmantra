'use client';
import { useState } from 'react';
import { useDB, update, uid } from '../lib/store';
import { Field, Modal } from './ui';

// Generic list + add/edit/delete used by most admin sections.
// fields: [key, label, type?, options?]
export default function Crud({ table, fields, title, cols, extra }) {
  const rows = useDB()[table];
  const [edit, setEdit] = useState(null);
  const [armed, setArmed] = useState('');
  const show = cols || fields.slice(0, 4).map((f) => f[0]);
  const label = (k) => fields.find((f) => f[0] === k)?.[1] || k;
  const text = (row, k) => {
    const opts = fields.find((f) => f[0] === k)?.[3];
    const hit = opts?.find((o) => Array.isArray(o) && o[0] === row[k]);
    return hit ? hit[1] : String(row[k] ?? '').slice(0, 60);
  };
  const save = (e) => {
    e.preventDefault();
    if (!String(edit[fields[0][0]] || '').trim()) return;
    update((d) => {
      const i = d[table].findIndex((x) => x.id === edit.id);
      if (i >= 0) d[table][i] = edit; else d[table].push({ ...edit, id: uid() });
    });
    setEdit(null);
  };
  const blank = () => Object.fromEntries(fields.map(([k, , , o]) => [k, o ? (Array.isArray(o[0]) ? o[0][0] : o[0]) : '']));
  return (
    <div className="card mb-5">
      <div className="mb-3 flex items-center justify-between gap-2"><h3 className="h3">{title}</h3><button className="btn-primary" onClick={() => setEdit(blank())}>+ Add</button></div>
      <div className="overflow-x-auto">
        <table className="table">
          <thead><tr>{show.map((k) => <th key={k}>{label(k)}</th>)}<th>Actions</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {show.map((k) => <td key={k}>{text(r, k)}</td>)}
                <td className="whitespace-nowrap">
                  <button className="link" onClick={() => setEdit({ ...r })}>Edit</button>
                  <button className="link text-red-700" onClick={() => (armed === r.id ? update((d) => { d[table] = d[table].filter((x) => x.id !== r.id); }) : setArmed(r.id))}>{armed === r.id ? 'Tap again to delete' : 'Delete'}</button>
                  {extra?.(r)}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={show.length + 1}>Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title={`${edit.id ? 'Edit' : 'Add'} – ${title}`} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-3">
            {fields.map(([k, l, type, options]) => <Field key={k} label={l} type={type} area={type === 'area'} options={options} value={edit[k]} onChange={(v) => setEdit((s) => ({ ...s, [k]: v }))} />)}
            <button className="btn-primary w-full">Save</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
