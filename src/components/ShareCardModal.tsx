import React, { useState } from 'react';
import { X, Download, Share2, Copy } from 'lucide-react';
import { toPng } from 'html-to-image';

interface ShareCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardRef: React.RefObject<HTMLDivElement | null>;
  dateStr: string;
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  isOpen,
  onClose,
  cardRef,
  dateStr
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    try {
      setIsGenerating(true);
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `90_day_challenge_${dateStr}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error generating image', err);
      alert('Could not generate image snapshot.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyImage = async () => {
    if (!cardRef.current) return;
    try {
      setIsGenerating(true);
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      alert('Copied story card image to clipboard!');
    } catch (err) {
      console.error('Error copying image', err);
      alert('Clipboard copy not supported in this browser. Please use Download instead.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <Share2 size={22} color="#10b981" />
            Share Daily Progress
          </h2>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
          Generate a high-res image of your 90-Day Challenge clipboard for today ({dateStr}) to post on Instagram Stories or share with your accountability partners!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            className="btn btn-success"
            onClick={handleDownloadImage}
            disabled={isGenerating}
            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
          >
            <Download size={18} />
            <span>{isGenerating ? 'Generating Image...' : 'Download Image PNG'}</span>
          </button>

          <button
            className="btn btn-primary"
            onClick={handleCopyImage}
            disabled={isGenerating}
            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
          >
            <Copy size={18} />
            <span>Copy Image to Clipboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
