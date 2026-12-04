import { ArrowBackIos, DeleteOutline, Edit, Person } from '@mui/icons-material';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  useMediaQuery,
  useTheme,
  Typography
} from '@mui/material';
import Can from 'auth/Can';
import { PERMISSIONS } from 'auth/permissions';
import ConfirmDialog from 'components/ConfirmDialog';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import { GridTextField, Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { deleteSupplier, getSupplierById, updateSupplier } from 'services/Supplier/supplier-api';
import {
  Supplier,
  SupplierCapability,
  SupplierCapabilityMaterial
} from 'services/Supplier/supplier-type';

function getFamilyDisplayName(capability?: SupplierCapability): string {
  const nameTh = capability?.productFamily?.nameTh;
  const nameEn = capability?.productFamily?.nameEn;
  const code = capability?.productFamilyCode;

  if (nameTh && nameEn) {
    return `${nameTh} (${nameEn})`;
  }

  return nameTh || nameEn || code || '-';
}

function getMaterialDisplayName(material?: SupplierCapabilityMaterial): string {
  const nameTh = material?.productMaterial?.nameTh;
  const nameEn = material?.productMaterial?.nameEn;
  const code = material?.productMaterialCode;

  if (nameTh && nameEn) {
    return `${nameTh} (${nameEn})`;
  }

  return nameTh || nameEn || code || '-';
}

type SupplierEditValues = {
  supplierName: string;
  supplierCode: string;
  supplierEmail: string;
  fullAddress: string;
  fullAddressEn: string;
  countryCode: string;
  province: string;
  city: string;
  district: string;
  town: string;
  street: string;
  detailAddress: string;
  postalCode: string;
  additional: string;
  contactName: string;
  contactNumber: string;
  wechat: string;
};

const toEditValues = (
  value: Supplier,
  contact?: Supplier['contacts'][number]
): SupplierEditValues => ({
  supplierName: value.supplierName || '',
  supplierCode: value.supplierCode || '',
  supplierEmail: value.supplierEmail || '',
  fullAddress: value.fullAddress || '',
  fullAddressEn: value.fullAddressEn || '',
  countryCode: value.countryCode || '',
  province: value.province || '',
  city: value.city || '',
  district: value.district || '',
  town: value.town || '',
  street: value.street || '',
  detailAddress: value.detailAddress || '',
  postalCode: value.postalCode || '',
  additional: value.additional || '',
  contactName: contact?.contactName || '',
  contactNumber: contact?.contactNumber || '',
  wechat: contact?.wechat || ''
});

export default function SupplierManagementDetail(): JSX.Element {
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const { t } = useTranslation();
  const history = useHistory();
  const location = useLocation<{ returnToList?: { pathname: string; search?: string } }>();
  const { id } = useParams<{ id: string }>();
  const [supplier, setSupplier] = useState<Supplier | undefined>();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editValues, setEditValues] = useState<SupplierEditValues | null>(null);

  const handleBackToSupplierList = () => {
    const returnToList = location.state?.returnToList;

    if (returnToList) {
      history.push({
        pathname: returnToList.pathname,
        search: returnToList.search || ''
      });
      return;
    }

    history.push(ROUTE_PATHS.SUPPLIER_MANAGEMENT);
  };

  const {
    data: supplierData,
    isFetching,
    refetch
  } = useQuery(['supplier', id], () => getSupplierById(id), {
    refetchOnWindowFocus: false
  });

  useEffect(() => {
    if (!supplierData) {
      return;
    }

    setSupplier(supplierData);
  }, [supplierData]);

  const defaultContact = useMemo(
    () => supplier?.contacts?.find((contact) => contact.isDefault) || supplier?.contacts?.[0],
    [supplier]
  );

  const openEdit = () => {
    if (!supplier) return;
    setEditValues(toEditValues(supplier, defaultContact));
    setIsEditOpen(true);
  };

  const saveEdit = async () => {
    if (!editValues) return;
    if (!editValues.supplierName.trim()) {
      toast.error('กรุณาระบุชื่อ Supplier');
      return;
    }
    setIsSaving(true);
    try {
      await updateSupplier(id, {
        supplierName: editValues.supplierName,
        supplierCode: editValues.supplierCode,
        supplierEmail: editValues.supplierEmail,
        fullAddress: editValues.fullAddress,
        fullAddressEn: editValues.fullAddressEn,
        countryCode: editValues.countryCode,
        province: editValues.province,
        city: editValues.city,
        district: editValues.district,
        town: editValues.town,
        street: editValues.street,
        detailAddress: editValues.detailAddress,
        postalCode: editValues.postalCode,
        additional: editValues.additional,
        contacts: [
          {
            contactName: editValues.contactName,
            contactNumber: editValues.contactNumber,
            wechat: editValues.wechat,
            isDefault: true
          }
        ]
      });
      await refetch();
      setIsEditOpen(false);
      toast.success('แก้ไข Supplier สำเร็จ');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'แก้ไข Supplier ไม่สำเร็จ');
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteSupplier(id);
      toast.success('ปิดใช้งาน Supplier สำเร็จ');
      handleBackToSupplierList();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'ลบ Supplier ไม่สำเร็จ');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const setEditField = (field: keyof SupplierEditValues, value: string) => {
    setEditValues((previous) => (previous ? { ...previous, [field]: value } : previous));
  };

  const renderReadOnlyField = (label: string, value?: string | null, multiline = false) => (
    <TextField
      fullWidth
      variant="outlined"
      label={label}
      value={value || '-'}
      InputLabelProps={{ shrink: true }}
      multiline={multiline}
      minRows={multiline ? 3 : undefined}
      disabled
    />
  );

  return (
    <Page>
      <LoadingDialog open={isFetching} />
      <PageTitle title={supplier?.supplierName || t('supplierManagement.action.view')} />
      <Wrapper>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          useFlexGap
          sx={{
            mt: 1,
            justifyContent: { sm: 'flex-end' },
            alignItems: { xs: 'flex-end', sm: 'center' }
          }}>
          <Button
            fullWidth={isDownSm}
            variant="contained"
            className="btn-cool-grey"
            startIcon={<ArrowBackIos />}
            onClick={handleBackToSupplierList}>
            {t('button.back')}
          </Button>
          <Can permission={PERMISSIONS.SUPPLIER_EDIT}>
            <Button variant="contained" color="primary" startIcon={<Edit />} onClick={openEdit}>
              แก้ไข Supplier
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteOutline />}
              onClick={() => setIsDeleteOpen(true)}>
              ลบ Supplier
            </Button>
          </Can>
        </Stack>
      </Wrapper>

      {isFetching ? (
        <Wrapper>
          <Stack alignItems="center" py={6}>
            <CircularProgress />
          </Stack>
        </Wrapper>
      ) : (
        <>
          <Wrapper>
            <Grid container spacing={1}>
              <GridTextField item xs={12} sm={12}>
                <Typography variant="subtitle1" fontWeight={600}>
                  {t('supplierManagement.detail.generalInfo')}
                </Typography>
              </GridTextField>

              <GridTextField item xs={12} sm={6}>
                {renderReadOnlyField(t('supplierManagement.column.id'), supplier?.id)}
              </GridTextField>
              <GridTextField item xs={12} sm={6}>
                {renderReadOnlyField(t('supplierManagement.column.name'), supplier?.supplierName)}
              </GridTextField>
              <GridTextField item xs={12} sm={6}>
                {renderReadOnlyField(t('supplierManagement.column.code'), supplier?.supplierCode)}
              </GridTextField>
              <GridTextField item xs={12} sm={6}>
                {renderReadOnlyField(t('supplierManagement.column.email'), supplier?.supplierEmail)}
              </GridTextField>
              <GridTextField item xs={12} sm={6}>
                {renderReadOnlyField(
                  t('supplierManagement.column.countryCode'),
                  supplier?.countryCode
                )}
              </GridTextField>
              <GridTextField item xs={12} sm={6}>
                {renderReadOnlyField(t('supplierManagement.column.status'), supplier?.status)}
              </GridTextField>
              <GridTextField item xs={12} sm={6}>
                <TextField
                  fullWidth
                  variant="outlined"
                  label={t('supplierManagement.column.additional')}
                  value={supplier?.additional || '-'}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{ readOnly: true }}
                />
              </GridTextField>

              <GridTextField item xs={12}>
                <Typography variant="subtitle1" fontWeight={600} sx={{ mt: 1 }}>
                  Supplier Capabilities
                </Typography>
              </GridTextField>

              <GridTextField item xs={12}>
                {(supplier?.capabilities || []).length > 0 ? (
                  <Stack spacing={1.5}>
                    {(supplier?.capabilities || []).map((capability) => (
                      <Paper
                        key={capability.productFamilyCode}
                        elevation={0}
                        sx={{
                          p: 2,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2
                        }}>
                        <Stack spacing={1}>
                          <Typography variant="body1" fontWeight={600}>
                            {getFamilyDisplayName(capability)}
                          </Typography>

                          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                            {capability.coversAllMaterials ? (
                              <Chip label="All Materials" color="primary" variant="outlined" />
                            ) : null}
                            {!capability.coversAllMaterials && capability.materials.length > 0
                              ? capability.materials.map((material) => (
                                <Chip
                                  key={`${capability.productFamilyCode}-${material.productMaterialCode}`}
                                  label={getMaterialDisplayName(material)}
                                  size="small"
                                  variant="outlined"
                                />
                              ))
                              : null}
                            {!capability.coversAllMaterials && capability.materials.length === 0 ? (
                              <Typography variant="body2" color="text.secondary">
                                -
                              </Typography>
                            ) : null}
                          </Stack>
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </GridTextField>
            </Grid>
          </Wrapper>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Wrapper>
                <Grid container spacing={2}>
                  <Grid
                    item
                    xs={12}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                      minHeight: 40
                    }}>
                    <Typography variant="h6">
                      {t('supplierManagement.column.address.title')}
                    </Typography>
                    <Chip
                      label={supplier?.status || '-'}
                      size="small"
                      color={supplier?.status === 'ACTIVE' ? 'success' : 'default'}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderBottom: '1px solid #eee'
                      }}>
                      <Stack spacing={1}>
                        <Typography variant="subtitle2" sx={{ color: '#888', fontWeight: 500 }}>
                          {supplier?.fullAddressEn || t('supplierManagement.column.fullAddress')}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#555' }}>
                          {supplier?.fullAddress || '-'}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{ mt: 1, flexWrap: 'wrap' }}
                          useFlexGap>
                          <Chip
                            label={`${t('supplierManagement.column.address.province')}: ${supplier?.province || '-'
                              }`}
                            size="small"
                          />
                          <Chip
                            label={`${t('supplierManagement.column.city')}: ${supplier?.city || '-'
                              }`}
                            size="small"
                          />
                          <Chip
                            label={`${t('supplierManagement.column.address.amphure')}: ${supplier?.district || '-'
                              }`}
                            size="small"
                          />
                          <Chip
                            label={`${t('supplierManagement.column.address.tumbon')}: ${supplier?.town || '-'
                              }`}
                            size="small"
                          />
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>

                  <Grid item xs={12}>
                    {renderReadOnlyField(
                      t('supplierManagement.column.fullAddressEn'),
                      supplier?.fullAddressEn,
                      true
                    )}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    {renderReadOnlyField(t('supplierManagement.column.street'), supplier?.street)}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    {renderReadOnlyField(
                      t('supplierManagement.column.detailAddress'),
                      supplier?.detailAddress
                    )}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    {renderReadOnlyField(
                      t('supplierManagement.column.address.postalCode'),
                      supplier?.postalCode
                    )}
                  </Grid>
                </Grid>
              </Wrapper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Wrapper>
                <Grid container spacing={2}>
                  <Grid
                    item
                    xs={12}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                      minHeight: 40
                    }}>
                    <Typography variant="h6">
                      {t('supplierManagement.detail.contactInfo')}
                    </Typography>
                    <Chip
                      label={`${supplier?.contacts?.length || 0} ${t(
                        'supplierManagement.detail.allContacts'
                      )}`}
                      size="small"
                    />
                  </Grid>

                  {(supplier?.contacts || []).length > 0 ? (
                    supplier?.contacts.map((contact, index) => (
                      <Grid item xs={12} key={contact.id || index}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            borderBottom: '1px solid #eee'
                          }}>
                          <Stack direction="row" spacing={1} alignItems="flex-start">
                            <Stack
                              direction="row"
                              spacing={2}
                              alignItems="center"
                              sx={{ flex: 1, minWidth: 0 }}>
                              <IconButton size="small" disabled>
                                <Person />
                              </IconButton>
                              <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body1" fontWeight={600}>
                                  {contact.contactName || '-'}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#666' }}>
                                  {'Tel: ' + contact.contactNumber || '-'}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#666' }}>
                                  {'Wechat: ' + contact.wechat != null ? contact.wechat : '-'}
                                </Typography>
                              </Stack>
                            </Stack>
                            {contact.isDefault && (
                              <Chip label="Default" size="small" color="primary" />
                            )}
                          </Stack>
                        </Paper>
                      </Grid>
                    ))
                  ) : (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        -
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Wrapper>
            </Grid>
          </Grid>

          <Wrapper>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              useFlexGap
              sx={{
                mt: 1,
                justifyContent: { sm: 'flex-end' },
                alignItems: { xs: 'flex-end', sm: 'center' }
              }}>
              <Button
                fullWidth={isDownSm}
                variant="contained"
                className="btn-cool-grey"
                onClick={handleBackToSupplierList}
                startIcon={<ArrowBackIos />}>
                {t('button.back')}
              </Button>
            </Stack>
          </Wrapper>
        </>
      )}

      <Dialog
        open={isEditOpen}
        onClose={() => !isSaving && setIsEditOpen(false)}
        fullWidth
        maxWidth="md">
        <DialogTitle>แก้ไขข้อมูล Supplier</DialogTitle>
        <DialogContent>
          {editValues ? (
            <Grid container spacing={2} sx={{ pt: 1 }}>
              {(
                [
                  ['supplierName', 'ชื่อ Supplier'],
                  ['supplierCode', 'รหัสย่อ'],
                  ['supplierEmail', 'อีเมล'],
                  ['countryCode', 'ประเทศ'],
                  ['province', 'จังหวัด'],
                  ['city', 'เมือง'],
                  ['district', 'อำเภอ/เขต'],
                  ['town', 'ตำบล/แขวง'],
                  ['street', 'ถนน'],
                  ['detailAddress', 'รายละเอียดที่อยู่'],
                  ['postalCode', 'รหัสไปรษณีย์'],
                  ['contactName', 'ผู้ติดต่อ'],
                  ['contactNumber', 'เบอร์ติดต่อ'],
                  ['wechat', 'Wechat']
                ] as Array<[keyof SupplierEditValues, string]>
              ).map(([field, label]) => (
                <Grid item xs={12} sm={6} key={field}>
                  <TextField
                    fullWidth
                    label={label}
                    value={editValues[field]}
                    InputLabelProps={{ shrink: true }}
                    onChange={(event) => setEditField(field, event.target.value)}
                  />
                </Grid>
              ))}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="ที่อยู่ภาษาไทย"
                  value={editValues.fullAddress}
                  InputLabelProps={{ shrink: true }}
                  onChange={(event) => setEditField('fullAddress', event.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="ที่อยู่ภาษาอังกฤษ"
                  value={editValues.fullAddressEn}
                  InputLabelProps={{ shrink: true }}
                  onChange={(event) => setEditField('fullAddressEn', event.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="เพิ่มเติม"
                  value={editValues.additional}
                  InputLabelProps={{ shrink: true }}
                  onChange={(event) => setEditField('additional', event.target.value)}
                />
              </Grid>
            </Grid>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditOpen(false)} disabled={isSaving}>
            ยกเลิก
          </Button>
          <Button variant="contained" onClick={saveEdit} disabled={isSaving}>
            บันทึก
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={isDeleteOpen}
        title="ยืนยันลบ Supplier"
        message="ระบบจะปิดใช้งาน Supplier และเก็บประวัติเอกสารเดิมไว้ ต้องการดำเนินการต่อหรือไม่"
        confirmText="ยืนยัน"
        cancelText="ยกเลิก"
        isShowCancelButton
        isShowConfirmButton
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </Page>
  );
}
