import Swal, { SweetAlertIcon } from 'sweetalert2';

const baseCustomClass = {
  popup: 'rd-swal-popup',
  title: 'rd-swal-title',
  htmlContainer: 'rd-swal-html',
  actions: 'rd-swal-actions',
  confirmButton: 'rd-swal-confirm',
  cancelButton: 'rd-swal-cancel',
};

const ToastMixin = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
  customClass: {
    popup: 'rd-swal-toast',
  },
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export function swalToast(icon: SweetAlertIcon, title: string, text?: string) {
  return ToastMixin.fire({
    icon,
    title,
    text,
  });
}

export function swalSuccess(title: string, text?: string, confirmButtonText = 'Oke, Sip!') {
  return Swal.fire({
    icon: 'success',
    title,
    text,
    confirmButtonText,
    confirmButtonColor: '#2563EB',
    buttonsStyling: true,
    customClass: baseCustomClass,
  });
}

export function swalError(title: string, text?: string, confirmButtonText = 'Mengerti') {
  return Swal.fire({
    icon: 'error',
    title,
    text,
    confirmButtonText,
    confirmButtonColor: '#DC2626',
    customClass: baseCustomClass,
  });
}

export function swalWarning(title: string, text?: string, confirmButtonText = 'Oke') {
  return Swal.fire({
    icon: 'warning',
    title,
    text,
    confirmButtonText,
    confirmButtonColor: '#D97706',
    customClass: baseCustomClass,
  });
}

export function swalInfo(title: string, text?: string, confirmButtonText = 'Tutup') {
  return Swal.fire({
    icon: 'info',
    title,
    text,
    confirmButtonText,
    confirmButtonColor: '#2563EB',
    customClass: baseCustomClass,
  });
}

export async function swalConfirm(options: {
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  icon?: SweetAlertIcon;
  tone?: 'primary' | 'danger' | 'warning' | 'success';
}): Promise<boolean> {
  const colorMap = {
    primary: '#2563EB',
    danger: '#DC2626',
    warning: '#D97706',
    success: '#059669',
  };
  const result = await Swal.fire({
    icon: options.icon || 'question',
    title: options.title,
    text: options.text,
    showCancelButton: true,
    confirmButtonText: options.confirmText || 'Ya, Lanjutkan',
    cancelButtonText: options.cancelText || 'Batal',
    confirmButtonColor: colorMap[options.tone || 'primary'],
    cancelButtonColor: '#64748B',
    reverseButtons: true,
    customClass: baseCustomClass,
  });
  return result.isConfirmed;
}

/**
 * Celebratory SweetAlert2 modal after student finishes Pretest, Posttest, or Adaptive Mission.
 */
export function swalScoreCelebration(params: {
  title: string;
  subtitle: string;
  score: number;
  secondaryLabel?: string;
  secondaryValue?: string;
  litScore?: number;
  numScore?: number;
  confirmText?: string;
}) {
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const toneColor = params.score >= 75 ? '#059669' : params.score >= 55 ? '#2563EB' : '#D97706';

  const domainGrid =
    params.litScore !== undefined && params.numScore !== undefined
      ? `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;">
        <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:12px;padding:10px;">
          <div style="font-size:11px;font-weight:600;color:#1E40AF;">Literasi Membaca</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:700;color:#1E3A8A;margin-top:2px;">${params.litScore}</div>
        </div>
        <div style="background:#F0FDFA;border:1px solid #99F6E4;border-radius:12px;padding:10px;">
          <div style="font-size:11px;font-weight:600;color:#0F766E;">Numerasi</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:700;color:#134E4A;margin-top:2px;">${params.numScore}</div>
        </div>
      </div>`
      : params.secondaryLabel && params.secondaryValue
      ? `
      <div style="background:#EEF2FF;border:1px solid #C7D2FE;border-radius:12px;padding:10px;margin-top:12px;">
        <div style="font-size:11px;font-weight:600;color:#3730A3;">${escape(params.secondaryLabel)}</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:700;color:#312E81;margin-top:2px;">${escape(params.secondaryValue)}</div>
      </div>`
      : '';

  return Swal.fire({
    icon: params.score >= 70 ? 'success' : 'info',
    title: params.title,
    html: `
      <p style="margin:0 0 14px;color:#475569;font-size:14px;">${escape(params.subtitle)}</p>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:16px;">
        <div style="font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;">Skor Akhir</div>
        <div style="font-family:'JetBrains Mono',monospace;font-size:42px;font-weight:800;color:${toneColor};line-height:1.1;margin-top:4px;">${params.score}</div>
      </div>
      ${domainGrid}
    `,
    confirmButtonText: params.confirmText || 'Lihat Rincian & Umpan Balik',
    confirmButtonColor: '#2563EB',
    customClass: baseCustomClass,
  });
}
