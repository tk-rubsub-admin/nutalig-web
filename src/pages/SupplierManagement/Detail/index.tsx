import { Add, ArrowBackIos, DeleteOutline, Edit, Person } from '@mui/icons-material';
import {
  Autocomplete,
  Button,
  Chip,
  CircularProgress,
  Checkbox,
  FormControlLabel,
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
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { getProductFamilies } from 'services/Product/product-api';
import { ProductFamily } from 'services/Product/product-type';
import {
  deleteSupplier,
  getSupplierById,
  replaceSupplierCapabilities,
  updateSupplier
} from 'services/Supplier/supplier-api';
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

function getSubtypeDisplayName(capability?: SupplierCapability): string {
  const subtype = capability?.productSubtype1;
  if (!subtype) return 'ทุก Subtype1';
  return subtype.nameTh && subtype.nameEn
    ? `${subtype.nameTh} (${subtype.nameEn})`
    : subtype.nameTh || subtype.nameEn || subtype.code;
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

function getProductFamilyLabel(family: ProductFamily): string {
  if (family.nameTh && family.nameEn) return `${family.nameTh} (${family.nameEn})`;
  return family.nameTh || family.nameEn || family.code;
}

function getProductMaterialLabel(material: any): string {
  if (material.nameTh && material.nameEn) return `${material.nameTh} (${material.nameEn})`;
  return material.nameTh || material.nameEn || material.code;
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
  contacts: SupplierEditContact[];
  capabilities: SupplierEditCapability[];
};

type SupplierEditContact = {
  id?: string;
  contactName: string;
  contactNumber: string;
  wechat: string;
  isDefault: boolean;
};

type SupplierEditCapability = {
  productFamilyCode: string;
  productSubtype1Code: string;
  productMaterialCodes: string[];
  coversAllMaterials: boolean;
};

type SupplierEditField = Exclude<keyof SupplierEditValues, 'contacts' | 'capabilities'>;

const toEditValues = (value: Supplier): SupplierEditValues => ({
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
  contacts: (value.contacts || []).map((contact) => ({
    id: contact.id,
    contactName: contact.contactName || '',
    contactNumber: contact.contactNumber || '',
    wechat: contact.wechat || '',
    isDefault: Boolean(contact.isDefault)
  })),
  capabilities: (value.capabilities || []).map((capability) => ({
    productFamilyCode: capability.productFamilyCode,
    productSubtype1Code: capability.productSubtype1Code || '',
    productMaterialCodes: capability.coversAllMaterials
      ? []
      : capability.materials.map((material) => material.productMaterialCode),
    coversAllMaterials: capability.coversAllMaterials
  }))
});

export default function SupplierManagementDetail(): JSX.Element {
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const { t } = useTranslation();
  const history = useHistory();
  const location = useLocation<{ returnToList?: { pathname: string; search?: string } }>();
  const { id } = useParams<{ id: string }>();
  const [supplier, setSupplier] = useState<Supplier | undefined>();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editValues, setEditValues] = useState<SupplierEditValues | null>(null);
  const { data: productFamilies = [], isFetching: isProductFamiliesFetching } = useQuery<
    ProductFamily[]
  >('supplier-detail-product-families', getProductFamilies, { refetchOnWindowFocus: false });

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

  const openEdit = () => {
    if (!supplier) return;
    setEditValues(toEditValues(supplier));
    setIsEditing(true);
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
        contacts: editValues.contacts.map((contact) => ({
          id: contact.id ? Number(contact.id) : undefined,
          contactName: contact.contactName,
          contactNumber: contact.contactNumber,
          wechat: contact.wechat,
          isDefault: contact.isDefault
        }))
      });
      await replaceSupplierCapabilities(
        id,
        editValues.capabilities.map((capability) => ({
          productFamilyCode: capability.productFamilyCode,
          productSubtype1Code: capability.productSubtype1Code || null,
          productMaterialCode: capability.coversAllMaterials ? [] : capability.productMaterialCodes
        }))
      );
      await refetch();
      setIsEditing(false);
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

  const setEditField = (field: SupplierEditField, value: string) => {
    setEditValues((previous) => (previous ? { ...previous, [field]: value } : previous));
  };

  const setEditContactField = (
    index: number,
    field: keyof Omit<SupplierEditContact, 'id' | 'isDefault'>,
    value: string
  ) => {
    setEditValues((previous) => {
      if (!previous) return previous;
      const contacts = [...previous.contacts];
      contacts[index] = { ...contacts[index], [field]: value };
      return { ...previous, contacts };
    });
  };

  const setDefaultContact = (index: number) => {
    setEditValues((previous) =>
      previous
        ? {
          ...previous,
          contacts: previous.contacts.map((contact, contactIndex) => ({
            ...contact,
            isDefault: contactIndex === index
          }))
        }
        : previous
    );
  };

  const addContact = () => {
    setEditValues((previous) =>
      previous
        ? {
          ...previous,
          contacts: [
            ...previous.contacts,
            {
              contactName: '',
              contactNumber: '',
              wechat: '',
              isDefault: previous.contacts.length === 0
            }
          ]
        }
        : previous
    );
  };

  const removeContact = (index: number) => {
    setEditValues((previous) => {
      if (!previous) return previous;
      const contacts = previous.contacts.filter((_contact, contactIndex) => contactIndex !== index);
      if (contacts.length > 0 && !contacts.some((contact) => contact.isDefault)) {
        contacts[0] = { ...contacts[0], isDefault: true };
      }
      return { ...previous, contacts };
    });
  };

  const addCapability = () => {
    setEditValues((previous) =>
      previous
        ? {
          ...previous,
          capabilities: [
            ...previous.capabilities,
            {
              productFamilyCode: '',
              productSubtype1Code: '',
              productMaterialCodes: [],
              coversAllMaterials: false
            }
          ]
        }
        : previous
    );
  };

  const addCapabilityForFamily = (productFamilyCode: string) => {
    setEditValues((previous) =>
      previous
        ? {
          ...previous,
          capabilities: [
            ...previous.capabilities,
            {
              productFamilyCode,
              productSubtype1Code: '',
              productMaterialCodes: [],
              coversAllMaterials: false
            }
          ]
        }
        : previous
    );
  };

  const removeCapability = (index: number) => {
    setEditValues((previous) =>
      previous
        ? {
          ...previous,
          capabilities: previous.capabilities.filter(
            (_capability, capabilityIndex) => capabilityIndex !== index
          )
        }
        : previous
    );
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
      <LoadingDialog open={isFetching || isSaving} />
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
            {isEditing ? (
              <>
                <Button
                  variant="contained"
                  className="btn-cool-grey"
                  onClick={() => {
                    setEditValues(null);
                    setIsEditing(false);
                  }}
                  disabled={isSaving}>
                  ยกเลิก
                </Button>
                <Button variant="contained" color="primary" onClick={saveEdit} disabled={isSaving}>
                  บันทึก
                </Button>
              </>
            ) : (
              <>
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
              </>
            )}
          </Can>
        </Stack>
      </Wrapper>

      {isFetching ? (
        <Wrapper>
          <Stack alignItems="center" py={6}>
            <CircularProgress />
          </Stack>
        </Wrapper>
      ) : isEditing && editValues ? (
        <Wrapper>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6">แก้ไขข้อมูล Supplier</Typography>
            </Grid>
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
                ['postalCode', 'รหัสไปรษณีย์']
              ] as Array<[SupplierEditField, string]>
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
            <Grid item xs={12}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1 }}>
                <Typography variant="h6">ผู้ติดต่อ</Typography>
                <Button startIcon={<Add />} variant="outlined" onClick={addContact}>
                  เพิ่มผู้ติดต่อ
                </Button>
              </Stack>
              <Stack spacing={1.5}>
                {editValues.contacts.map((contact, index) => (
                  <Paper key={contact.id || `new-${index}`} variant="outlined" sx={{ p: 2 }}>
                    <Grid container spacing={1.5} alignItems="center">
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          label="ชื่อผู้ติดต่อ"
                          value={contact.contactName}
                          InputLabelProps={{ shrink: true }}
                          onChange={(event) =>
                            setEditContactField(index, 'contactName', event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          label="เบอร์ติดต่อ"
                          value={contact.contactNumber}
                          InputLabelProps={{ shrink: true }}
                          onChange={(event) =>
                            setEditContactField(index, 'contactNumber', event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <TextField
                          fullWidth
                          label="Wechat"
                          value={contact.wechat}
                          InputLabelProps={{ shrink: true }}
                          onChange={(event) =>
                            setEditContactField(index, 'wechat', event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={6} sm={1}>
                        <Button
                          size="small"
                          variant={contact.isDefault ? 'contained' : 'outlined'}
                          onClick={() => setDefaultContact(index)}>
                          Default
                        </Button>
                      </Grid>
                      <Grid item xs={6} sm={1} sx={{ textAlign: 'right' }}>
                        <IconButton color="error" onClick={() => removeContact(index)}>
                          <DeleteOutline />
                        </IconButton>
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
                {editValues.contacts.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    ยังไม่มีผู้ติดต่อ
                  </Typography>
                ) : null}
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1 }}>
                <Typography variant="h6">Supplier Capabilities</Typography>
                <Button startIcon={<Add />} variant="outlined" onClick={addCapability}>
                  เพิ่ม Product Family
                </Button>
              </Stack>
              <Stack spacing={1.5}>
                {(() => {
                  const groups: Array<{ familyCode: string; indexes: number[] }> = [];
                  editValues.capabilities.forEach((capability, index) => {
                    const group = groups.find(
                      (item) => item.familyCode === capability.productFamilyCode
                    );
                    if (group && capability.productFamilyCode) group.indexes.push(index);
                    else
                      groups.push({
                        familyCode: capability.productFamilyCode || `__new-${index}`,
                        indexes: [index]
                      });
                  });
                  const selectedFamilyCodes = editValues.capabilities
                    .map((capability) => capability.productFamilyCode)
                    .filter(Boolean);

                  return groups.map((group) => {
                    const firstIndex = group.indexes[0];
                    const familyCode = editValues.capabilities[firstIndex].productFamilyCode;
                    const selectedFamily = productFamilies.find(
                      (family) => family.code === familyCode
                    );
                    const materials =
                      selectedFamily?.materialList || selectedFamily?.productMaterialList || [];
                    return (
                      <Paper
                        key={`capability-family-${group.familyCode}`}
                        variant="outlined"
                        sx={{ p: 2 }}>
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={1}
                          alignItems={{ sm: 'center' }}
                          sx={{ mb: 1.5 }}>
                          <Autocomplete
                            fullWidth
                            options={productFamilies.filter(
                              (family) =>
                                family.code === familyCode ||
                                !selectedFamilyCodes.includes(family.code)
                            )}
                            loading={isProductFamiliesFetching}
                            value={selectedFamily || null}
                            getOptionLabel={getProductFamilyLabel}
                            isOptionEqualToValue={(option, value) => option.code === value.code}
                            onChange={(_event, family) =>
                              setEditValues((previous) =>
                                previous
                                  ? {
                                    ...previous,
                                    capabilities: previous.capabilities.map((item, itemIndex) =>
                                      group.indexes.includes(itemIndex)
                                        ? {
                                          ...item,
                                          productFamilyCode: family?.code || '',
                                          productSubtype1Code: '',
                                          productMaterialCodes: [],
                                          coversAllMaterials: false
                                        }
                                        : item
                                    )
                                  }
                                  : previous
                              )
                            }
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                required
                                label="Product Family"
                                InputLabelProps={{ shrink: true }}
                              />
                            )}
                            sx={{ maxWidth: { sm: 520 } }}
                          />
                          {selectedFamily ? (
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => addCapabilityForFamily(familyCode)}>
                              เพิ่ม Subtype1
                            </Button>
                          ) : null}
                        </Stack>
                        <Stack spacing={1}>
                          {group.indexes.map((index) => {
                            const capability = editValues.capabilities[index];
                            const subtypeOptions = selectedFamily?.subtype1List || [];
                            const selectedSubtypeCodes = group.indexes
                              .filter((rowIndex) => rowIndex !== index)
                              .map(
                                (rowIndex) => editValues.capabilities[rowIndex].productSubtype1Code
                              )
                              .filter(Boolean);
                            return (
                              <Grid
                                container
                                spacing={1.5}
                                alignItems="center"
                                key={`capability-row-${index}`}>
                                <Grid item xs={12} sm={3}>
                                  <Autocomplete
                                    options={subtypeOptions.filter(
                                      (subtype) =>
                                        subtype.code === capability.productSubtype1Code ||
                                        !selectedSubtypeCodes.includes(subtype.code)
                                    )}
                                    value={
                                      subtypeOptions.find(
                                        (subtype) => subtype.code === capability.productSubtype1Code
                                      ) || null
                                    }
                                    getOptionLabel={(subtype) =>
                                      [subtype.nameTh, subtype.nameEn].filter(Boolean).join(' (') +
                                      (subtype.nameTh && subtype.nameEn ? ')' : '') ||
                                      subtype.code
                                    }
                                    isOptionEqualToValue={(option, value) =>
                                      option.code === value.code
                                    }
                                    disabled={!selectedFamily}
                                    onChange={(_event, subtype) =>
                                      setEditValues((previous) =>
                                        previous
                                          ? {
                                            ...previous,
                                            capabilities: previous.capabilities.map(
                                              (item, itemIndex) =>
                                                itemIndex === index
                                                  ? {
                                                    ...item,
                                                    productSubtype1Code: subtype?.code || '',
                                                    productMaterialCodes: [],
                                                    coversAllMaterials: false
                                                  }
                                                  : item
                                            )
                                          }
                                          : previous
                                      )
                                    }
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        label="Product Subtype1"
                                        InputLabelProps={{ shrink: true }}
                                      />
                                    )}
                                  />
                                </Grid>
                                <Grid item xs={12} sm={3}>
                                  <Autocomplete
                                    multiple
                                    disableCloseOnSelect
                                    options={materials}
                                    value={materials.filter((material) =>
                                      capability.productMaterialCodes.includes(material.code)
                                    )}
                                    getOptionLabel={getProductMaterialLabel}
                                    isOptionEqualToValue={(option, value) =>
                                      option.code === value.code
                                    }
                                    disabled={!selectedFamily || capability.coversAllMaterials}
                                    onChange={(_event, selectedMaterials) =>
                                      setEditValues((previous) =>
                                        previous
                                          ? {
                                            ...previous,
                                            capabilities: previous.capabilities.map(
                                              (item, itemIndex) =>
                                                itemIndex === index
                                                  ? {
                                                    ...item,
                                                    productMaterialCodes: selectedMaterials.map(
                                                      (material) => material.code
                                                    )
                                                  }
                                                  : item
                                            )
                                          }
                                          : previous
                                      )
                                    }
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        label="Product Material"
                                        InputLabelProps={{ shrink: true }}
                                      />
                                    )}
                                  />
                                </Grid>
                                <Grid item xs={12} sm={5}>
                                  <FormControlLabel
                                    control={
                                      <Checkbox
                                        checked={capability.coversAllMaterials}
                                        disabled={!selectedFamily}
                                        onChange={(event) =>
                                          setEditValues((previous) =>
                                            previous
                                              ? {
                                                ...previous,
                                                capabilities: previous.capabilities.map(
                                                  (item, itemIndex) =>
                                                    itemIndex === index
                                                      ? {
                                                        ...item,
                                                        coversAllMaterials:
                                                          event.target.checked,
                                                        productMaterialCodes: []
                                                      }
                                                      : item
                                                )
                                              }
                                              : previous
                                          )
                                        }
                                      />
                                    }
                                    label="รองรับทุก Material"
                                  />
                                </Grid>
                                <Grid item xs={12} sm={1} sx={{ textAlign: 'right' }}>
                                  <IconButton color="error" onClick={() => removeCapability(index)}>
                                    <DeleteOutline />
                                  </IconButton>
                                </Grid>
                              </Grid>
                            );
                          })}
                        </Stack>
                      </Paper>
                    );
                  });
                })()}
                {editValues.capabilities.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    ยังไม่มี Supplier Capability
                  </Typography>
                ) : null}
              </Stack>
            </Grid>
          </Grid>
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
                    {(() => {
                      const familyGroups = new Map<string, SupplierCapability[]>();
                      (supplier?.capabilities || []).forEach((capability) => {
                        const current = familyGroups.get(capability.productFamilyCode) || [];
                        current.push(capability);
                        familyGroups.set(capability.productFamilyCode, current);
                      });

                      return Array.from(familyGroups.entries()).map(
                        ([familyCode, capabilities]) => (
                          <Paper
                            key={familyCode}
                            elevation={0}
                            sx={{
                              p: 2,
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 2
                            }}>
                            <Stack spacing={1.5}>
                              <Typography variant="body1" fontWeight={600}>
                                {getFamilyDisplayName(capabilities[0])}
                              </Typography>
                              {capabilities.map((capability) => (
                                <Paper
                                  key={`${capability.productFamilyCode}-${capability.productSubtype1Code || 'all'
                                    }`}
                                  variant="outlined"
                                  sx={{ p: 1.5, bgcolor: 'background.default' }}>
                                  <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
                                    {getSubtypeDisplayName(capability)}
                                  </Typography>
                                  <Stack
                                    direction="row"
                                    spacing={1}
                                    useFlexGap
                                    sx={{ flexWrap: 'wrap' }}>
                                    {capability.coversAllMaterials ? (
                                      <Chip
                                        label="All Materials"
                                        color="primary"
                                        variant="outlined"
                                      />
                                    ) : null}
                                    {!capability.coversAllMaterials &&
                                      capability.materials.length > 0
                                      ? capability.materials.map((material) => (
                                        <Chip
                                          key={`${capability.productFamilyCode}-${capability.productSubtype1Code || 'all'
                                            }-${material.productMaterialCode}`}
                                          label={getMaterialDisplayName(material)}
                                          size="small"
                                          variant="outlined"
                                        />
                                      ))
                                      : null}
                                    {!capability.coversAllMaterials &&
                                      capability.materials.length === 0 ? (
                                      <Typography variant="body2" color="text.secondary">
                                        -
                                      </Typography>
                                    ) : null}
                                  </Stack>
                                </Paper>
                              ))}
                            </Stack>
                          </Paper>
                        )
                      );
                    })()}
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
