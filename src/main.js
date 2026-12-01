import '@fontsource-variable/manrope';
import './styles.css';

const photoInput = document.querySelector('#photo-input');
const photoTrigger = document.querySelector('#photo-trigger');
const photoTriggerText = document.querySelector('#photo-trigger-text');
const ownerImage = document.querySelector('#owner-image');
const photoError = document.querySelector('#photo-error');
const photoStatus = document.querySelector('#photo-status');

let photoUrl;
let photoRequest = 0;

photoTrigger.addEventListener('click', () => photoInput.click());

photoInput.addEventListener('change', async () => {
  const [file] = photoInput.files;
  if (!file) return;

  photoInput.value = '';
  photoError.hidden = true;
  photoStatus.textContent = '';
  const request = ++photoRequest;
  const selectedUrl = URL.createObjectURL(file);

  try {
    const preview = new Image();
    preview.src = selectedUrl;
    await preview.decode();

    if (request !== photoRequest) {
      URL.revokeObjectURL(selectedUrl);
      return;
    }

    ownerImage.src = selectedUrl;
    ownerImage.alt = 'Store owner photo';
    ownerImage.classList.add('has-photo');
    photoTriggerText.textContent = 'Change photo';
    photoStatus.textContent = 'Store owner photo updated.';
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = selectedUrl;
  } catch {
    URL.revokeObjectURL(selectedUrl);
    if (request !== photoRequest) return;
    photoError.textContent = 'This photo couldn’t be displayed. Try a JPG, PNG or WebP image.';
    photoError.hidden = false;
  }
});

const cardUrl = new URL('/', window.location.href).href;
const shareButton = document.querySelector('#share-card');
const shareLabel = document.querySelector('#share-label');
const shareStatus = document.querySelector('#share-status');
const dialog = document.querySelector('#card-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogDescription = document.querySelector('#dialog-description');
const qrImage = document.querySelector('#qr-image');
const downloadQr = document.querySelector('#download-qr');
const shareUrl = document.querySelector('#share-url');

shareUrl.value = cardUrl;

function showDialog(view, title, description) {
  dialog.dataset.view = view;
  dialogTitle.textContent = title;
  dialogDescription.textContent = description;
  qrImage.hidden = true;
  downloadQr.hidden = true;
  shareUrl.hidden = view !== 'copy';
  dialog.showModal();
}

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

let sharing = false;
let shareFeedbackTimer;

shareButton.addEventListener('click', async () => {
  if (sharing) return;
  sharing = true;

  try {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'ZENO MART', url: cardUrl });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(cardUrl);
      shareLabel.textContent = 'LINK COPIED';
      shareStatus.textContent = 'Card link copied to your clipboard.';
      window.clearTimeout(shareFeedbackTimer);
      shareFeedbackTimer = window.setTimeout(() => {
        shareLabel.textContent = 'SHARE CARD';
        shareStatus.textContent = '';
      }, 2300);
    } catch {
      showDialog('copy', 'Share this card', 'Copy this link to share Zeno Mart’s card.');
      shareUrl.focus();
      shareUrl.select();
    }
  } finally {
    sharing = false;
  }
});

let qrCodeRequest;

document.querySelector('#show-qr').addEventListener('click', async () => {
  showDialog('qr', 'Share by QR code', 'Preparing the QR code…');

  try {
    qrCodeRequest ??= import('qrcode').then(({ default: qrCode }) => (
      qrCode.toDataURL(cardUrl, { width: 432, margin: 4, errorCorrectionLevel: 'M' })
    ));
    const qrData = await qrCodeRequest;
    if (!dialog.open || dialog.dataset.view !== 'qr') return;

    qrImage.src = qrData;
    downloadQr.href = qrData;
    qrImage.hidden = false;
    downloadQr.hidden = false;
    dialogDescription.textContent = 'Scan this code with your camera to open the Zeno Mart card.';
  } catch {
    qrCodeRequest = undefined;
    if (!dialog.open || dialog.dataset.view !== 'qr') return;
    dialogDescription.textContent = 'The QR code couldn’t be displayed. You can still share the card link.';
    shareUrl.hidden = false;
  }
});
