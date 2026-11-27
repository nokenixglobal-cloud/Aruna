//=============================================================
//apps\mobile\src\components\ui\forms\AppUploadGalleryField.tsx
//=============================================================

import { AppUploadField, type AppUploadFieldProps } from './AppUploadField';

export type AppUploadGalleryFieldProps = Omit<AppUploadFieldProps, 'presentation'>;

/** Image/gallery-focused variant with a compact responsive thumbnail grid. */
export function AppUploadGalleryField({
  label = 'Foto dan gambar',
  buttonLabel = 'Pilih foto',
  acceptLabel = 'PNG, JPG, atau WEBP',
  ...props
}: AppUploadGalleryFieldProps) {
  return <AppUploadField {...props} label={label} buttonLabel={buttonLabel} acceptLabel={acceptLabel} presentation="grid" />;
}
