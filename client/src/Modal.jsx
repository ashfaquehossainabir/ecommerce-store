export default function Modal({ title, onClose, children }) {
  return <dialog ref={d => d && !d.open && d.showModal()} onClose={onClose} onClick={e => e.target === e.currentTarget && e.currentTarget.close()} aria-label={title}>
    <div className="modal"><div className="modal-head"><h3>{title}</h3><button aria-label="Close" onClick={onClose}>✕</button></div>{children}</div>
  </dialog>;
}
export const Confirm = ({ ask, onClose }) => <Modal title={ask.title} onClose={onClose}><p>{ask.text}</p>
  <div className="modal-actions"><button onClick={onClose}>Keep it</button><button className="danger" onClick={() => { onClose(); ask.run(); }}>{ask.yes}</button></div></Modal>;
