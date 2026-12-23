import { useEffect, useRef, useState } from 'react';
import { Copy, X } from 'lucide-react';

export default function InquiryDialog({ name, demo, inquiry, onClose }) {
  const dialog = useRef(null);
  const preview = useRef(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      if (element.open) element.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(inquiry.message);
      setFeedback('Message copied.');
    } catch {
      preview.current.focus();
      preview.current.select();
      setFeedback('Message selected. Use your device’s copy command.');
    }
  }

  return (
    <dialog ref={dialog} className="inquiry-dialog" onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="inquiry-title">
      <div className="dialog-header">
        <h2 id="inquiry-title">{inquiry.title}</h2>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close inquiry"><X size={22} aria-hidden="true" /></button>
      </div>
      <p className="subdued">{demo
        ? name + ' is a fictional venue, so this message is not sent anywhere and nothing is booked. You can copy the sample request.'
        : 'Live WhatsApp contact is unavailable. You can copy this inquiry.'}</p>
      <label htmlFor="inquiry-message">Inquiry message</label>
      <textarea id="inquiry-message" ref={preview} value={inquiry.message} readOnly rows={5} />
      <button className="button button-lime" type="button" onClick={copyMessage}><Copy size={16} aria-hidden="true" /> Copy message</button>
      <div role="status" className="copy-feedback">{feedback}</div>
    </dialog>
  );
}
