import { object, string } from 'yup'
import { useAdminForm } from '../../../hooks/useAdminForm'
import { createLocation, updateLocation, uploadLocationImage } from '../../../services/locationService'
import type { Location } from '../../../types/models'
import FormField from '../../FormField'
import FormActions from '../fields/FormActions'
import ImageFileField from '../fields/ImageFileField'
import { bindField, bindFileField } from '../fields/bindField'
import { imageFileSchema } from '../fields/imageFileSchema'
import { saveImageSafely } from '../fields/saveImageSafely'

interface LocationFormProps {
  item: Location | null
  onSaved: () => void
  onCancel: () => void
}

interface LocationFormValues {
  tenViTri: string
  tinhThanh: string
  quocGia: string
  hinhAnh: string
  file: File | null
}

const schema = object({
  tenViTri: string().trim().required('Vui lòng nhập tên vị trí'),
  tinhThanh: string().trim().required('Vui lòng nhập tỉnh thành'),
  quocGia: string().trim().required('Vui lòng nhập quốc gia'),
  hinhAnh: string().url('URL ảnh không hợp lệ'),
  file: imageFileSchema,
})

const LocationForm = ({ item, onSaved, onCancel }: LocationFormProps) => {
  const formik = useAdminForm<LocationFormValues>({
    initialValues: {
      tenViTri: item?.tenViTri ?? '',
      tinhThanh: item?.tinhThanh ?? '',
      quocGia: item?.quocGia ?? '',
      hinhAnh: item?.hinhAnh ?? '',
      file: null,
    },
    validationSchema: schema,
    save: async ({ file, ...payload }) => {
      const saved = item ? await updateLocation(item.id, { ...payload, id: item.id }) : await createLocation(payload)
      if (file) await saveImageSafely(() => uploadLocationImage(item?.id ?? saved.id, file))
    },
    onSaved,
  })
  const field = bindField(formik)

  return (
    <form onSubmit={formik.handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <FormField label="Tên vị trí" {...field('tenViTri')} />
      <FormField label="Tỉnh thành" {...field('tinhThanh')} />
      <FormField label="Quốc gia" {...field('quocGia')} />
      <FormField label="Hình ảnh (URL)" {...field('hinhAnh')} />
      <ImageFileField {...bindFileField(formik)} />
      <FormActions isSubmitting={formik.isSubmitting} isEdit={Boolean(item)} onCancel={onCancel} />
    </form>
  )
}

export default LocationForm
