import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  TextField,
  Button,
} from '@/shared/components/ui';
import { useMediaQuery } from '@/shared/hooks/use-media-query';

interface CreateAlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Caller xử lý success/failure (toast + đóng modal). */
  onSubmit: (name: string) => Promise<void>;
}

function CreateAlbumModal({ isOpen, onClose, onSubmit }: CreateAlbumModalProps) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const nameInputRef = React.useRef<HTMLInputElement>(null);

  // Chỉ tự focus input trên thiết bị có hover; mobile tránh mở keyboard đột ngột.
  const canHover = useMediaQuery('(hover: hover)');

  useEffect(() => {
    if (isOpen) setName('');
  }, [isOpen]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || !name.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(name);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      titleId="create-album-title"
      size="sm"
      initialFocusRef={canHover ? nameInputRef : undefined}
    >
      <form onSubmit={handleSubmit}>
        <DialogHeader titleId="create-album-title" title="Tạo album" onClose={onClose} />
        <DialogBody>
          <TextField
            ref={nameInputRef}
            id="new-album-name"
            name="album-name"
            variant="boxed"
            label="Tên album"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nhập tên album…"
          />
        </DialogBody>
        <DialogFooter>
          <Button type="submit" disabled={submitting || !name.trim()} className="w-full">
            {submitting ? 'Đang tạo…' : 'Tạo album'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

export default CreateAlbumModal;
