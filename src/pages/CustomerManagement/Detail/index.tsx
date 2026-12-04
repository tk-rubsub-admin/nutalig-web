import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import { Add, ArrowBackIos, Cancel, DeleteOutline, Edit, Person, Save } from '@mui/icons-material';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import ConfirmDialog from 'components/ConfirmDialog';
import ActivityHistoryTimeline from 'components/ActivityHistoryTimeline';
import PageTitle from 'components/PageTitle';
import { GridTextField, Wrapper } from 'components/Styled';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { Page } from 'layout/LayoutRoute';
import { useEffect, useMemo, useRef, useState, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import { getCountry, getDistrict, getProvince, getSubDistrict } from 'services/Address/address-api';
import {
  addCustomerContact,
  addCustomerAddress,
  addCustomerBillingProfile,
  getCustomer,
  removeCustomerAddress,
  removeCustomerContact,
  removeCustomerBillingProfile,
  updateCustomer
} from 'services/Customer/customer-api';
import { getActivityHistory } from 'services/ActivityHistory/activity-history-api';
import {
  Address,
  Contact,
  CreateCustomerAddressRequest,
  CreateCustomerContactRequest,
  Customer,
  CustomerBillingProfile,
  CreateCustomerBillingProfileRequest,
  UpdateCustomerRequest
} from 'services/Customer/customer-type';
import { Country } from 'services/Address/address-type';
import { GROUP_CODE } from 'services/Config/config-type';
import { getSystemConfig } from 'services/Config/config-api';
import { getSales } from 'services/Sales/sales-api';
import toast from 'react-hot-toast';
import LoadingDialog from 'components/LoadingDialog';
import { PERMISSIONS } from 'auth/permissions';
import Can from 'auth/Can';
import { formatNumber } from 'utils/utils';

export interface CustomerParam {
  id: string;
}

export default function CustomerDetail(): JSX.Element {
  const formatOrderTotalDisplay = (value?: number | null) => {
    const numericValue = Number(value || 0);
    return numericValue === 0 ? '' : formatNumber(numericValue);
  };

  const TabPanel = ({
    children,
    currentTab,
    value
  }: {
    children: React.ReactNode;
    currentTab: 'detail' | 'history';
    value: 'detail' | 'history';
  }) => {
    if (currentTab !== value) {
      return null;
    }
    return <>{children}</>;
  };

  const useStyles = makeStyles({
    noResultMessage: {
      textAlign: 'center',
      fontSize: '1.2em',
      fontWeight: 'bold',
      padding: '48px 0'
    },
    tableHeader: {
      border: `2px solid ${BRAND_COLORS.sand}`,
      fontWeight: 'bold',
      paddingLeft: '10px',
      textAlign: 'center'
    },
    datePickerFromTo: {
      '&& .MuiOutlinedInput-input': {
        padding: '16.5px 14px',
        fontSize: '14px'
      },
      '&& .MuiFormLabel-root': {
        fontSize: '13px'
      }
    },
    hideObject: {
      display: 'none'
    }
  });
  const classes = useStyles();
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const history = useHistory();
  const location = useLocation();
  const params = useParams<CustomerParam>();
  const { t } = useTranslation();
  const [customer, setCustomer] = useState<Customer>();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [actionType, setActionType] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [msg, setMsg] = useState<string>('');
  const [visibleConfirmationDialog, setVisibleConfirmationDialog] = useState(false);
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isBillingProfileDialogOpen, setIsBillingProfileDialogOpen] = useState(false);
  const [tab, setTab] = useState<'detail' | 'history'>('detail');
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [selectedBillingProfile, setSelectedBillingProfile] = useState<CustomerBillingProfile | null>(null);
  const [billingProfileForm, setBillingProfileForm] = useState<CreateCustomerBillingProfileRequest>({
    profileName: '', billingProfileType: 'VAT', billingName: '', taxId: '', branchCode: '', branchName: '',
    addressLine1: '', addressLine2: '', subdistrict: '', district: '', province: '', postcode: '',
    country: 'Thailand', email: '', phone: '', isDefault: false
  });
  const branchInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleBackToCustomerList = () => {
    const returnToList = (location.state as any)?.returnToList;
    if (returnToList?.pathname) {
      history.push({
        pathname: returnToList.pathname,
        search: returnToList.search || ''
      });
      return;
    }
    history.push(ROUTE_PATHS.CUSTOMER_MANAGEMENT);
  };

  const {
    data: customerData,
    refetch: customerRefetch,
    isFetching
  } = useQuery(['customer', params.id], () => getCustomer(params.id), {
    refetchOnWindowFocus: false
  });
  const {
    data: activityHistory = [],
    isFetching: isActivityHistoryFetching,
    refetch: refetchActivityHistory
  } = useQuery(['customer-activity-history', params.id], () => getActivityHistory('CUSTOMER', params.id), {
    refetchOnWindowFocus: false
  });
  const { data: customerTypeList, isFetching: isCustomerTypeFetching } = useQuery(
    ['customer-type', GROUP_CODE.CUSTOMER_TYPE],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_TYPE),
    {
      refetchOnWindowFocus: false
    }
  );
  const { data: creditTermList, isFetching: isCreditTermFetching } = useQuery(
    ['credit-term-list', GROUP_CODE.CUSTOMER_CREDIT_TERM],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_CREDIT_TERM),
    { refetchOnWindowFocus: false }
  );
  const { data: paymentTermList, isFetching: isPaymentTermFetching } = useQuery(
    ['payment-term-list', GROUP_CODE.CUSTOMER_PAYMENT_TERM],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_PAYMENT_TERM),
    { refetchOnWindowFocus: false }
  );
  const { data: customerTierList, isFetching: isCustomerTierFetching } = useQuery(
    ['customer-tier', GROUP_CODE.CUSTOMER_TIER],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_TIER),
    { refetchOnWindowFocus: false }
  );
  const { data: customerSegmentList, isFetching: isCustomerSegmentFetching } = useQuery(
    ['customer-segment', GROUP_CODE.CUSTOMER_SEGMENT],
    () => getSystemConfig(GROUP_CODE.CUSTOMER_SEGMENT),
    { refetchOnWindowFocus: false }
  );
  const { data: salesOptions = [], isFetching: isSalesFetching } = useQuery(
    'customer-sales-options',
    () => getSales(1, 20),
    { refetchOnWindowFocus: false }
  );
  const { data: provinces = [] } = useQuery('province', () => getProvince(), {
    refetchOnWindowFocus: false
  });
  const { data: districts = [] } = useQuery('district', () => getDistrict(), {
    refetchOnWindowFocus: false
  });
  const { data: subdistricts = [] } = useQuery('subdistrict', () => getSubDistrict(), {
    refetchOnWindowFocus: false
  });
  const { data: countries = [] } = useQuery('country', () => getCountry(), {
    refetchOnWindowFocus: false
  });

  const getSalesLabels = (salesIds: string[]) =>
    salesIds
      .map((salesId) => {
        const selectedSales = salesOptions.find((option) => option.salesId === salesId);
        return selectedSales ? `${selectedSales.salesId} - ${selectedSales.nickname || selectedSales.name}` : salesId;
      })
      .join(', ');

  const initialValues = useMemo(
    () => ({
      customerName: customer?.customerName ?? '',
      email: customer?.email ?? '',
      type: customer?.customerType?.code ?? '',
      tier: customer?.customerTier?.code ?? '',
      segment: customer?.customerSegment?.code ?? '',
      taxId: customer?.taxId ?? '',
      companyName: customer?.companyName ?? '',
      companyBranchCode: customer?.branchNumber ?? '',
      companyBranchName: customer?.branchName ?? '',
      branches: customer?.branches?.length
        ? customer.branches.map((branch) => ({ branchCode: branch.branchCode, branchName: branch.branchName, isDefault: branch.isDefault }))
        : [{ branchCode: customer?.branchNumber ?? '', branchName: customer?.branchName ?? '', isDefault: true }],
      creditTerm: customer?.customerCreditTerm?.code ?? '',
      paymentTerm: customer?.customerPaymentTerm?.code ?? '',
      billingCondition: customer?.customerBillingCondition ?? '',
      paymentCycle: customer?.customerPaymentCycle ?? '',
      salesAccounts: customer?.salesAccounts?.length
        ? customer.salesAccounts
        : customer?.salesAccount
          ? [customer.salesAccount]
          : [],
      coSalesAccount: customer?.coSalesAccount ?? ''
    }),
    [customer]
  );

  const formik = useFormik({
    initialValues,
    // Do not replace in-progress branch rows when React Query refreshes customer data.
    enableReinitialize: !canEdit,
    validationSchema: Yup.object().shape({
      // customerName: Yup.string()
      //   .max(255)
      //   .required(t('customerManagement.message.validateCustomerName')),
      type: Yup.string().max(255).required(t('customerManagement.message.validateType')),
      tier: Yup.string().max(255).nullable(),
      segment: Yup.string().max(255).nullable(),
      companyName: Yup.string().when('type', {
        is: 'COMPANY',
        then: Yup.string().required(t('customerManagement.message.validateCompanyName')),
        otherwise: Yup.string().nullable()
      }),
      companyBranchCode: Yup.string().when('type', {
        is: 'COMPANY',
        then: Yup.string().required(t('customerManagement.message.validateCompanyBranchCode')),
        otherwise: Yup.string().nullable()
      }),
      companyBranchName: Yup.string().when('type', {
        is: 'COMPANY',
        then: Yup.string().required(t('customerManagement.message.validateCompanyBranchName')),
        otherwise: Yup.string().nullable()
      }),
      creditTerm: Yup.string().max(255).required(t('customerManagement.message.validateCreditTerm')),
      paymentTerm: Yup.string().max(255).required(t('customerManagement.message.validatePaymentTerm'))
    }),
    onSubmit: (values, actions) => {
      actions.setSubmitting(true);
      const payload: UpdateCustomerRequest = {
        customerName: values.customerName || null,
        customerType: values.type || null,
        customerTier: values.tier || null,
        customerSegment: values.segment || null,
        email: values.email || null,
        taxId: values.taxId || null,
        companyName: values.companyName || null,
        branchNumber: values.companyBranchCode || null,
        branchName: values.companyBranchName || null,
        branches: values.type === 'COMPANY' ? values.branches : [],
        creditTerm: values.creditTerm || null,
        paymentTerm: values.paymentTerm || null,
        billingCondition: values.billingCondition || null,
        paymentCycle: values.paymentCycle || null,
        salesAccount: values.salesAccounts[0] || null,
        salesAccounts: values.salesAccounts,
        coSalesAccount: values.coSalesAccount || null
      };
      const updatePromise = updateCustomer(customer?.id, payload);

      toast.promise(updatePromise, {
        loading: t('toast.loading'),
        success: () => {
          setCanEdit(false);
          customerRefetch();
          refetchActivityHistory();
          return t('toast.success');
        },
        error: t('toast.failed')
      });

      updatePromise.finally(() => {
        actions.setSubmitting(false);
      });
    }
  });

  const isHeadOffice = formik.values.companyBranchCode === '00000';

  const addBranchRow = () => {
    formik.setFieldValue('branches', [
      ...formik.values.branches,
      { branchCode: '', branchName: '', isDefault: false }
    ]);
  };

  const removeBranchRow = (index: number) => {
    if (formik.values.branches.length <= 1) return;
    formik.setFieldValue('branches', formik.values.branches.filter((_branch, branchIndex) => branchIndex !== index));
  };

  const updateBranchRow = (index: number, field: 'branchCode' | 'branchName', value: string) => {
    const nextBranches = formik.values.branches.map((branch, branchIndex) =>
      branchIndex === index ? { ...branch, [field]: value } : branch
    );
    // Update one immutable row at a time. This keeps the active input mounted
    // and avoids Formik's nested-path update replacing the input while typing.
    formik.setFieldValue('branches', nextBranches, false);
    const inputKey = `${field}-${index}`;
    requestAnimationFrame(() => branchInputRefs.current[inputKey]?.focus());
  };

  useEffect(() => {
    // Keep the form stable while the user is editing; otherwise a query refresh
    // can reset an input after its first character.
    if (!customerData || canEdit) return;

    setCustomer(customerData);
    setAddresses(customerData.addresses ?? []);
  }, [customerData, canEdit]);

  const handleStartEdit = () => {
    formik.resetForm();
    setCanEdit(true);
  };

  const handleCancelEdit = () => {
    formik.resetForm();
    setAddresses(customer?.addresses ?? []);
    setCanEdit(false);
  };

  const buildFullAddress = (address: {
    addressLine1: string;
    addressLine2: string;
    subdistrict: string;
    district: string;
    province: string;
    postcode: string;
  }) => {
    const isBangkok = address.province === 'กรุงเทพมหานคร';
    const subdistrictPrefix = isBangkok ? 'แขวง' : 'ตำบล';
    const districtPrefix = isBangkok ? 'เขต' : 'อำเภอ';

    return [
      address.addressLine1,
      address.addressLine2,
      address.subdistrict && `${subdistrictPrefix}${address.subdistrict}`,
      address.district && `${districtPrefix}${address.district}`,
      address.province && `จังหวัด${address.province}`,
      address.postcode
    ]
      .filter(Boolean)
      .join(' ');
  };

  const addressDialogFormik = useFormik({
    initialValues: {
      addressType: 'BILLING',
      isDefault: addresses.length === 0,
      label: '',
      addressLine1: '',
      addressLine2: '',
      province: '',
      district: '',
      subdistrict: '',
      postcode: '',
      country: 'TH'
    },
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      addressType: Yup.string().required(t('customerManagement.column.address.type')),
      country: Yup.string().required(t('customerManagement.column.address.country')),
      addressLine1: Yup.string().when('country', {
        is: 'TH',
        then: Yup.string().required(t('customerManagement.message.validateAddress')),
        otherwise: Yup.string().nullable().notRequired()
      }),
      province: Yup.string().when('country', {
        is: 'TH',
        then: Yup.string().required(t('customerManagement.message.validateProvince')),
        otherwise: Yup.string().nullable().notRequired()
      }),
      district: Yup.string().when('country', {
        is: 'TH',
        then: Yup.string().required(t('customerManagement.message.validateDistrict')),
        otherwise: Yup.string().nullable().notRequired()
      }),
      subdistrict: Yup.string().when('country', {
        is: 'TH',
        then: Yup.string().required(t('customerManagement.message.validateSubdistrict')),
        otherwise: Yup.string().nullable().notRequired()
      })
    }),
    onSubmit: () => undefined
  });
  const showThaiAddressFields = addressDialogFormik.values.country === 'TH';

  const openAddressDialog = () => {
    addressDialogFormik.resetForm({
      values: {
        addressType: 'BILLING',
        isDefault: addresses.length === 0,
        label: '',
        addressLine1: '',
        addressLine2: '',
        province: '',
        district: '',
        subdistrict: '',
        postcode: '',
        country: 'TH'
      }
    });
    setIsAddressDialogOpen(true);
  };

  const getAddressPayload = (): CreateCustomerAddressRequest => {
    const values = addressDialogFormik.values;
    const selectedProvince = provinces.find((item) => item.id === values.province);
    const selectedDistrict = districts.find((item) => item.id === values.district);
    const selectedSubdistrict = subdistricts.find((item) => item.id === values.subdistrict);

    return {
      addressType: values.addressType,
      isDefault: values.isDefault,
      label: values.label,
      addressLine1: values.addressLine1,
      addressLine2: values.addressLine2,
      subdistrict: selectedSubdistrict?.nameTh,
      district: selectedDistrict?.nameTh,
      province: selectedProvince?.nameTh,
      postcode: values.postcode,
      country: values.country
    };
  };

  const handleAddressSaveClick = async () => {
    const errors = await addressDialogFormik.validateForm();
    addressDialogFormik.setTouched({
      addressType: true,
      label: true,
      addressLine1: true,
      addressLine2: true,
      province: true,
      district: true,
      subdistrict: true,
      postcode: true,
      country: true
    });

    if (Object.keys(errors).length > 0) return;

    setActionType('add-address');
    setTitle(t('customerManagement.column.address.addNew'));
    setMsg(t('customerManagement.confirmMsgAddCustomerAddress'));
    setVisibleConfirmationDialog(true);
  };

  const handleConfirmAddAddress = () => {
    addressDialogFormik.setSubmitting(true);
    const addAddressPromise = addCustomerAddress(customer?.id, getAddressPayload());

    toast.promise(addAddressPromise, {
      loading: t('toast.loading'),
      success: () => {
        customerRefetch();
        refetchActivityHistory();
        addressDialogFormik.resetForm();
        setIsAddressDialogOpen(false);
        return t('toast.success');
      },
      error: t('toast.failed')
    });

    addAddressPromise.finally(() => {
      addressDialogFormik.setSubmitting(false);
    });
  };

  const handleDeleteAddressClick = (address: Address) => {
    setSelectedAddress(address);
    setActionType('delete-address');
    setTitle(t('button.delete'));
    setMsg(
      t('customerManagement.confirmMsgDeleteCustomerAddress', {
        label: address.label || address.fullAddress || address.addressLine1
      })
    );
    setVisibleConfirmationDialog(true);
  };

  const handleConfirmDeleteAddress = () => {
    if (!customer?.id || !selectedAddress?.id) return;

    const deleteAddressPromise = removeCustomerAddress(customer.id, selectedAddress.id);

    toast.promise(deleteAddressPromise, {
      loading: t('toast.loading'),
      success: () => {
        customerRefetch();
        refetchActivityHistory();
        setSelectedAddress(null);
        return t('toast.success');
      },
      error: t('toast.failed')
    });
  };

  const handleDeleteContactClick = (contact: Contact) => {
    setSelectedContact(contact);
    setActionType('delete-contact');
    setTitle(t('button.delete'));
    setMsg(
      t('customerManagement.confirmMsgDeleteCustomerContact', {
        name: contact.contactName || '-'
      })
    );
    setVisibleConfirmationDialog(true);
  };

  const openBillingProfileDialog = () => {
    setBillingProfileForm({
      profileName: '', billingProfileType: 'VAT', billingName: '', taxId: '', branchCode: '', branchName: '',
      addressLine1: '', addressLine2: '', subdistrict: '', district: '', province: '', postcode: '',
      country: 'Thailand', email: '', phone: '', isDefault: false
    });
    setIsBillingProfileDialogOpen(true);
  };

  const handleAddBillingProfile = () => {
    if (!customer?.id || !billingProfileForm.billingName.trim()) return;
    const promise = addCustomerBillingProfile(customer.id, billingProfileForm);
    toast.promise(promise, {
      loading: t('toast.loading'),
      success: () => {
        customerRefetch();
        refetchActivityHistory();
        setIsBillingProfileDialogOpen(false);
        return t('toast.success');
      },
      error: t('toast.failed')
    });
  };

  const handleDeleteBillingProfile = (profile: CustomerBillingProfile) => {
    if (!customer?.id || !profile.id || profile.isDefault) return;
    setSelectedBillingProfile(profile);
    setActionType('delete-billing-profile');
    setTitle(t('button.delete'));
    setMsg(`ยืนยันการลบหัวบิล ${profile.billingName || profile.profileName || ''} หรือไม่`);
    setVisibleConfirmationDialog(true);
  };

  const handleConfirmDeleteBillingProfile = () => {
    if (!customer?.id || !selectedBillingProfile?.id) return;
    const promise = removeCustomerBillingProfile(customer.id, selectedBillingProfile.id);
    toast.promise(promise, {
      loading: t('toast.loading'),
      success: () => {
        customerRefetch();
        refetchActivityHistory();
        setSelectedBillingProfile(null);
        return t('toast.success');
      },
      error: t('toast.failed')
    });
  };

  const handleConfirmDeleteContact = () => {
    if (!customer?.id || !selectedContact?.id) return;

    const deleteContactPromise = removeCustomerContact(customer.id, selectedContact.id);

    toast.promise(deleteContactPromise, {
      loading: t('toast.loading'),
      success: () => {
        customerRefetch();
        refetchActivityHistory();
        setSelectedContact(null);
        return t('toast.success');
      },
      error: t('toast.failed')
    });
  };

  const contactDialogFormik = useFormik({
    initialValues: {
      contactName: '',
      contactNumber: ''
    },
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      contactName: Yup.string()
        .max(255)
        .required(t('customerManagement.message.validateContactName')),
      contactNumber: Yup.string()
        .matches(/^[0-9]{9,10}$/, t('customerManagement.message.invalidPhoneNumberFormat'))
        .required(t('customerManagement.message.validateContactNumber'))
    }),
    onSubmit: () => undefined
  });

  const openContactDialog = () => {
    contactDialogFormik.resetForm({
      values: {
        contactName: '',
        contactNumber: ''
      }
    });
    setIsContactDialogOpen(true);
  };

  const getContactPayload = (): CreateCustomerContactRequest => ({
    contactName: contactDialogFormik.values.contactName,
    contactNumber: contactDialogFormik.values.contactNumber
  });

  const handleContactSaveClick = async () => {
    const errors = await contactDialogFormik.validateForm();
    contactDialogFormik.setTouched({
      contactName: true,
      contactNumber: true
    });

    if (Object.keys(errors).length > 0) return;

    setActionType('add-contact');
    setTitle(t('customerManagement.addContact'));
    setMsg(t('customerManagement.confirmMsgAddCustomerContact'));
    setVisibleConfirmationDialog(true);
  };

  const handleConfirmAddContact = () => {
    contactDialogFormik.setSubmitting(true);
    const addContactPromise = addCustomerContact(customer?.id, getContactPayload());

    toast.promise(addContactPromise, {
      loading: t('toast.loading'),
      success: () => {
        customerRefetch();
        refetchActivityHistory();
        contactDialogFormik.resetForm();
        setIsContactDialogOpen(false);
        return t('toast.success');
      },
      error: t('toast.failed')
    });

    addContactPromise.finally(() => {
      contactDialogFormik.setSubmitting(false);
    });
  };

  return (
    <Page>
      <LoadingDialog
        open={
          isFetching ||
          formik.isSubmitting ||
          addressDialogFormik.isSubmitting ||
          contactDialogFormik.isSubmitting
        }
      />
      <PageTitle title={customer?.customerName} />
      <Wrapper>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          useFlexGap
          sx={{
            mt: 1,
            justifyContent: { sm: 'flex-end' }, // right-align when in row
            alignItems: { xs: 'flex-end', sm: 'center' } // right-align when stacked
          }}>
          <Button
            fullWidth={isDownSm}
            variant="contained"
            className="btn-cool-grey"
            onClick={handleBackToCustomerList}
            startIcon={<ArrowBackIos />}>
            {t('button.back')}
          </Button>
          {canEdit ? (
            <>
              <Button
                fullWidth={isDownSm}
                variant="contained"
                className="btn-amber-orange"
                onClick={handleCancelEdit}
                startIcon={<Cancel />}>
                {t('button.cancel')}
              </Button>
              <Button
                fullWidth={isDownSm}
                variant="contained"
                className="btn-emerald-green"
                onClick={() => {
                  setActionType('update');
                  setTitle(t('customerManagement.updateCustomer'));
                  setMsg(t('customerManagement.confirmMsgUpdateCustomer'));
                  setVisibleConfirmationDialog(true);
                }}
                startIcon={<Save />}>
                {t('button.update')}
              </Button>
            </>
          ) : (
            <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
              <Button
                fullWidth={isDownSm}
                variant="contained"
                className="btn-emerald-green"
                onClick={handleStartEdit}
                startIcon={<Edit />}>
                {t('button.edit')}
              </Button>
            </Can>
          )}
        </Stack>
      </Wrapper>
      <Tabs
        value={tab}
        onChange={(_event: SyntheticEvent, value: 'detail' | 'history') => setTab(value)}
        sx={{ mt: 2, mb: 2 }}>
        <Tab value="detail" label={t('customerManagement.detail')} />
        <Tab value="history" label={t('customerManagement.history')} />
      </Tabs>

      <TabPanel currentTab={tab} value="detail">
        <Wrapper>
          <Grid container spacing={1}>
            <GridTextField item xs={12} sm={12}>
              <Typography variant="subtitle1" fontWeight={600}>
                {t('customerManagement.detail')}
              </Typography>
            </GridTextField>

            {/* customerName */}
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="customerName"
                type="text"
                label={t('customerManagement.column.id')}
                fullWidth
                variant="outlined"
                value={customer?.id}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: true }}
              />
            </GridTextField>
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="customerName"
                type="text"
                label={t('customerManagement.column.name')}
                fullWidth
                variant="outlined"
                value={formik.values.customerName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.customerName && formik.errors.customerName)}
                helperText={formik.touched.customerName && formik.errors.customerName}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: !canEdit }}
              />
            </GridTextField>

            {/* type */}
            <GridTextField item xs={6} sm={6}>
              <TextField
                name="type"
                select
                fullWidth
                label={t('customerManagement.column.type')}
                disabled={isCustomerTypeFetching || !canEdit}
                InputLabelProps={{ shrink: true }}
                error={Boolean(formik.touched.type && formik.errors.type)}
                helperText={formik.touched.type && formik.errors.type}
                value={formik.values.type || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {customerTypeList?.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameTh}
                  </MenuItem>
                )) || []}
              </TextField>
            </GridTextField>

            {/* taxId */}
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="taxId"
                type="text"
                label={t('customerManagement.column.taxId')}
                fullWidth
                variant="outlined"
                value={formik.values.taxId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.taxId && formik.errors.taxId)}
                helperText={formik.touched.taxId && formik.errors.taxId}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: !canEdit }}
              />
            </GridTextField>

            {/* Company block */}
            {formik.values.type === 'COMPANY' ? (
              <>
                <GridTextField item xs={6} md={6}>
                  <TextField
                    name="companyBranchCode"
                    type="text"
                    label={t('customerManagement.column.company.branchCode')}
                    fullWidth
                    variant="outlined"
                    disabled={!canEdit || formik.values.companyBranchCode === '00000'}
                    value={formik.values.companyBranchCode}
                    onChange={(event) => {
                      formik.handleChange(event);
                      formik.setFieldValue('branches.0.branchCode', event.target.value);
                    }}
                    onBlur={formik.handleBlur}
                    error={Boolean(
                      formik.touched.companyBranchCode && formik.errors.companyBranchCode
                    )}
                    helperText={formik.touched.companyBranchCode && formik.errors.companyBranchCode}
                    InputLabelProps={{ shrink: true }}
                  />
                </GridTextField>

                <GridTextField item xs={6} md={6}>
                  <TextField
                    name="companyBranchName"
                    type="text"
                    label={t('customerManagement.column.company.branchName')}
                    fullWidth
                    variant="outlined"
                    disabled={!canEdit || formik.values.companyBranchCode === '00000'}
                    value={formik.values.companyBranchName}
                    onChange={(event) => {
                      formik.handleChange(event);
                      formik.setFieldValue('branches.0.branchName', event.target.value);
                    }}
                    onBlur={formik.handleBlur}
                    error={Boolean(
                      formik.touched.companyBranchName && formik.errors.companyBranchName
                    )}
                    helperText={formik.touched.companyBranchName && formik.errors.companyBranchName}
                    InputLabelProps={{ shrink: true }}
                  />
                </GridTextField>
                <GridTextField item xs={12}>
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    <Typography variant="subtitle2">สาขา</Typography>
                    {formik.values.branches.map((branch, index) => (
                      <Stack key={index} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
                        <TextField name={`branch-code-${index}`} inputRef={(input) => { branchInputRefs.current[`branchCode-${index}`] = input; }} autoComplete="off" label={t('customerManagement.column.company.branchCode')} value={branch.branchCode}
                          disabled={!canEdit} onChange={(event) => updateBranchRow(index, 'branchCode', event.target.value)} fullWidth />
                        <TextField name={`branch-name-${index}`} inputRef={(input) => { branchInputRefs.current[`branchName-${index}`] = input; }} autoComplete="off" label={t('customerManagement.column.company.branchName')} value={branch.branchName}
                          disabled={!canEdit} onChange={(event) => updateBranchRow(index, 'branchName', event.target.value)} fullWidth />
                        <Chip label={branch.isDefault ? 'Default' : 'Set default'} clickable={canEdit}
                          color={branch.isDefault ? 'primary' : 'default'} onClick={() => canEdit && formik.setFieldValue('branches', formik.values.branches.map((item, itemIndex) => ({ ...item, isDefault: itemIndex === index })))} />
                        {canEdit && <IconButton type="button" disabled={formik.values.branches.length === 1} onClick={() => removeBranchRow(index)}><DeleteOutline /></IconButton>}
                      </Stack>
                    ))}
                    {canEdit && <Button type="button" size="small" startIcon={<Add />} onClick={addBranchRow}>เพิ่มสาขา</Button>}
                  </Stack>
                </GridTextField>
              </>
            ) : null}

            {/* email */}
            <GridTextField item xs={6} sm={6}>
              <TextField
                name="email"
                type="text"
                label={t('customerManagement.column.email')}
                fullWidth
                variant="outlined"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={Boolean(formik.touched.email && formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: !canEdit }}
              />
            </GridTextField>

            {/* creditTerm */}
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="creditTerm"
                select
                fullWidth
                label={t('customerManagement.column.creditTerm')}
                InputLabelProps={{ shrink: true }}
                error={Boolean(formik.touched.creditTerm && formik.errors.creditTerm)}
                helperText={formik.touched.creditTerm && formik.errors.creditTerm}
                value={formik.values.creditTerm ?? ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={isCreditTermFetching || !canEdit}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {creditTermList?.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameTh}
                  </MenuItem>
                )) || []}
              </TextField>
            </GridTextField>
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="paymentTerm"
                select
                fullWidth
                label={t('customerManagement.column.paymentTerm')}
                InputLabelProps={{ shrink: true }}
                error={Boolean(formik.touched.paymentTerm && formik.errors.paymentTerm)}
                helperText={formik.touched.paymentTerm && formik.errors.paymentTerm}
                value={formik.values.paymentTerm ?? ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                disabled={isPaymentTermFetching || !canEdit}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {paymentTermList?.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameTh}
                  </MenuItem>
                )) || []}
              </TextField>
            </GridTextField>
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="billingCondition"
                type="text"
                fullWidth
                label={t('customerManagement.column.billingCondition')}
                InputLabelProps={{ shrink: true }}
                value={formik.values.billingCondition ?? ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                InputProps={{ readOnly: !canEdit }}
              />
            </GridTextField>
            <GridTextField item xs={12} sm={6}>
              <TextField
                name="paymentCycle"
                type="text"
                fullWidth
                label={t('customerManagement.column.paymentCycle')}
                InputLabelProps={{ shrink: true }}
                value={formik.values.paymentCycle ?? ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                InputProps={{ readOnly: !canEdit }}
              />
            </GridTextField>

            {/* tier */}
            <GridTextField item xs={6} sm={6}>
              <TextField
                name="tier"
                select
                fullWidth
                label={t('customerManagement.column.tier')}
                disabled={isCustomerTierFetching || !canEdit}
                InputLabelProps={{ shrink: true }}
                error={Boolean(formik.touched.tier && formik.errors.tier)}
                helperText={formik.touched.tier && formik.errors.tier}
                value={formik.values.tier || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {customerTierList?.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameEn}
                  </MenuItem>
                )) || []}
              </TextField>
            </GridTextField>

            {/* segment */}
            <GridTextField item xs={6} sm={6}>
              <TextField
                name="segment"
                select
                fullWidth
                label={t('customerManagement.column.segment')}
                disabled={isCustomerSegmentFetching || !canEdit}
                InputLabelProps={{ shrink: true }}
                error={Boolean(formik.touched.segment && formik.errors.segment)}
                helperText={formik.touched.segment && formik.errors.segment}
                value={formik.values.segment || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {customerSegmentList?.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameTh}
                  </MenuItem>
                )) || []}
              </TextField>
            </GridTextField>

            <GridTextField item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                required
                label={t('customerManagement.column.salesAccount')}
                InputLabelProps={{ shrink: true }}
                error={Boolean(formik.touched.salesAccounts && formik.errors.salesAccounts)}
                helperText={formik.touched.salesAccounts && (formik.errors.salesAccounts as string)}
                value={formik.values.salesAccounts}
                onChange={(event) => {
                  formik.setFieldValue(
                    'salesAccounts',
                    typeof event.target.value === 'string'
                      ? event.target.value.split(',')
                      : event.target.value
                  );
                }}
                disabled={isSalesFetching || !canEdit}
                SelectProps={{
                  multiple: true,
                  renderValue: (selected) => getSalesLabels(selected as string[])
                }}>
                {salesOptions.map((option) => (
                  <MenuItem key={option.salesId} value={option.salesId}>
                    {`${option.salesId} - ${option.nickname || option.name}`}
                  </MenuItem>
                ))}
              </TextField>
            </GridTextField>
            <GridTextField item xs={12} sm={6}>
              <TextField
                type="text"
                label={t('customerManagement.column.coSalesAccount')}
                fullWidth
                onChange={({ target }) => {
                  formik.setFieldValue('coSalesAccount', target.value);
                }}
                onBlur={formik.handleBlur}
                variant="outlined"
                value={formik.values.coSalesAccount}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: !canEdit }}
              />
            </GridTextField>
            <GridTextField item xs={12} sm={6}>
              <TextField
                type="text"
                label={t('customerManagement.column.totalSalesOrderAmount')}
                fullWidth
                variant="outlined"
                value={formatOrderTotalDisplay(customer?.totalSalesOrderAmount)}
                InputLabelProps={{ shrink: true }}
                InputProps={{ readOnly: true }}
              />
            </GridTextField>
          </Grid>
        </Wrapper>
        <Wrapper sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">หัวบิล</Typography>
                <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                  <Button variant="contained" size="small" startIcon={<Add />} onClick={openBillingProfileDialog}>
                    เพิ่มหัวบิล
                  </Button>
                </Can>
              </Stack>
            </Grid>
            {customer?.billingProfiles?.length ? customer.billingProfiles.map((profile: CustomerBillingProfile, index) => (
              <Grid item xs={12} key={profile.id || index}>
                <Paper elevation={0} sx={{ p: 2, border: '1px solid #eee' }}>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="subtitle1" fontWeight={600}>
                        {profile.profileName || profile.billingName || `หัวบิล ${index + 1}`}
                      </Typography>
                      {profile.isDefault && <Chip label="ค่าเริ่มต้น" size="small" color="primary" />}
                      <Chip label={profile.billingProfileType === 'NO_VAT' ? 'ไม่จด VAT' : 'จด VAT'} size="small" />
                      <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                        <IconButton
                          size="small"
                          color="error"
                          disabled={Boolean(profile.isDefault)}
                          aria-label="ลบหัวบิล"
                          onClick={() => handleDeleteBillingProfile(profile)}>
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Can>
                    </Stack>
                    <Grid container spacing={1}>
                      <Grid item xs={12} sm={6}><Typography variant="body2">ชื่อหัวบิล: {profile.billingName || '-'}</Typography></Grid>
                      <Grid item xs={12} sm={6}><Typography variant="body2">เลขประจำตัวผู้เสียภาษี: {profile.taxId || '-'}</Typography></Grid>
                      <Grid item xs={12} sm={6}><Typography variant="body2">รหัสสาขา: {profile.branchCode || '-'}</Typography></Grid>
                      <Grid item xs={12} sm={6}><Typography variant="body2">ชื่อสาขา: {profile.branchName || '-'}</Typography></Grid>
                      <Grid item xs={12} sm={6}><Typography variant="body2">อีเมล: {profile.email || '-'}</Typography></Grid>
                      <Grid item xs={12} sm={6}><Typography variant="body2">เบอร์โทร: {profile.phone || '-'}</Typography></Grid>
                      <Grid item xs={12}>
                        <Typography variant="body2">
                          ที่อยู่: {[profile.addressLine1, profile.addressLine2, profile.subdistrict, profile.district, profile.province, profile.postcode]
                            .filter(Boolean)
                            .join(' ') || '-'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Stack>
                </Paper>
              </Grid>
            )) : (
              <Grid item xs={12}><Typography color="text.secondary">ยังไม่มีข้อมูลหัวบิล</Typography></Grid>
            )}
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
                  <Typography variant="h6">{t('customerManagement.column.address.title')}</Typography>
                  <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Add />}
                      onClick={openAddressDialog}>
                      {t('customerManagement.column.address.addNew')}
                    </Button>
                  </Can>
                </Grid>
                {addresses.map((address, index) => (
                  <Grid item xs={12} key={address.id || index}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderBottom: '1px solid #eee',
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: BRAND_UI.sandTint
                        }
                      }}>
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                          {/* Label */}
                          {address.label && (
                            <Typography variant="subtitle2" sx={{ color: '#888', fontWeight: 500 }}>
                              {address.label}
                            </Typography>
                          )}

                          {/* Address */}
                          <Typography variant="body2" sx={{ color: '#555' }}>
                            {buildFullAddress(address)}
                          </Typography>

                          {/* Tags */}
                          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                            {address.isDefault && (
                              <Chip
                                label="ค่าเริ่มต้น"
                                size="small"
                                sx={{
                                  bgcolor: BRAND_COLORS.terracotta,
                                  color: '#000'
                                }}
                              />
                            )}

                            {address.addressType && (
                              <Chip
                                label={t(
                                  `customerManagement.column.addressType.${address.addressType?.toLowerCase()}`
                                )}
                                size="small"
                              />
                            )}
                          </Stack>
                        </Stack>

                        <Stack direction="row" justifyContent="flex-end">
                          <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                            <IconButton
                              size="small"
                              color="error"
                              aria-label={t('button.delete')}
                              onClick={() => handleDeleteAddressClick(address)}>
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </Can>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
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
                  <Typography variant="h6">{t('customerManagement.column.contacts')}</Typography>
                  <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Add />}
                      onClick={openContactDialog}>
                      {t('customerManagement.addContact')}
                    </Button>
                  </Can>
                </Grid>

                {customer?.contacts?.map((contact: Contact, index) => (
                  <Grid item xs={12} key={contact.id || index}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderBottom: '1px solid #eee',
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: BRAND_UI.sandTint
                        }
                      }}>
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <Stack
                          direction="row"
                          spacing={2}
                          alignItems="center"
                          sx={{ flex: 1, minWidth: 0 }}>
                          <Person sx={{ fontSize: 32 }} />

                          <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body1" fontWeight={600}>
                              {contact.contactName || '-'}
                            </Typography>

                            <Typography variant="body2" sx={{ color: '#666' }}>
                              {contact.contactNumber || '-'}
                            </Typography>
                          </Stack>
                        </Stack>

                        <Stack direction="row" justifyContent="flex-end">
                          <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                            <IconButton
                              size="small"
                              color="error"
                              aria-label={t('button.delete')}
                              onClick={() => handleDeleteContactClick(contact)}>
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </Can>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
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
              justifyContent: { sm: 'flex-end' }, // right-align when in row
              alignItems: { xs: 'flex-end', sm: 'center' } // right-align when stacked
            }}>
            <Button
              fullWidth={isDownSm}
              variant="contained"
              className="btn-cool-grey"
              onClick={handleBackToCustomerList}
              startIcon={<ArrowBackIos />}>
              {t('button.back')}
            </Button>
            {canEdit ? (
              <>
                <Button
                  fullWidth={isDownSm}
                  variant="contained"
                  className="btn-amber-orange"
                  onClick={handleCancelEdit}
                  startIcon={<Cancel />}>
                  {t('button.cancel')}
                </Button>
                <Button
                  fullWidth={isDownSm}
                  variant="contained"
                  className="btn-emerald-green"
                  onClick={() => {
                    setActionType('update');
                    setTitle(t('customerManagement.updateCustomer'));
                    setMsg(t('customerManagement.confirmMsgUpdateCustomer'));
                    setVisibleConfirmationDialog(true);
                  }}
                  startIcon={<Save />}>
                  {t('button.update')}
                </Button>
              </>
            ) : (
              <Can permission={PERMISSIONS.CUSTOMER_EDIT}>
                <Button
                  fullWidth={isDownSm}
                  variant="contained"
                  className="btn-emerald-green"
                  onClick={handleStartEdit}
                  startIcon={<Edit />}>
                  {t('button.edit')}
                </Button>
              </Can>
            )}
          </Stack>
        </Wrapper>
      </TabPanel>

      <TabPanel currentTab={tab} value="history">
        <Wrapper>
          <Grid container spacing={1}>
            <GridTextField item xs={12} sm={12}>
              <Typography variant="subtitle1" fontWeight={600}>
                {t('customerManagement.history')}
              </Typography>
            </GridTextField>
            <GridTextField item xs={12}>
              {isActivityHistoryFetching ? null : (
                <ActivityHistoryTimeline records={activityHistory} />
              )}
            </GridTextField>
          </Grid>
        </Wrapper>
      </TabPanel>
      <ConfirmDialog
        open={visibleConfirmationDialog}
        title={title}
        message={msg}
        confirmText={t('button.confirm')}
        cancelText={t('button.cancel')}
        onConfirm={() => {
          if (actionType === 'clear') {
            formik.resetForm();
          } else if (actionType === 'add-address') {
            handleConfirmAddAddress();
          } else if (actionType === 'add-contact') {
            handleConfirmAddContact();
          } else if (actionType === 'delete-address') {
            handleConfirmDeleteAddress();
          } else if (actionType === 'delete-contact') {
            handleConfirmDeleteContact();
          } else if (actionType === 'delete-billing-profile') {
            handleConfirmDeleteBillingProfile();
          } else if (actionType === 'update') {
            formik.handleSubmit();
          }
          setVisibleConfirmationDialog(false);
        }}
        onCancel={() => {
          if (actionType === 'delete-address') {
            setSelectedAddress(null);
          } else if (actionType === 'delete-contact') {
            setSelectedContact(null);
          } else if (actionType === 'delete-billing-profile') {
            setSelectedBillingProfile(null);
          }
          setVisibleConfirmationDialog(false);
        }}
        isShowCancelButton={true}
        isShowConfirmButton={true}
      />
      <Dialog
        open={isBillingProfileDialogOpen}
        onClose={() => setIsBillingProfileDialogOpen(false)}
        fullWidth
        maxWidth="md">
        <DialogTitle>เพิ่มหัวบิล</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="ประเภทหัวบิล" value={billingProfileForm.billingProfileType || 'VAT'} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, billingProfileType: event.target.value as 'VAT' | 'NO_VAT' })}>
                <MenuItem value="VAT">จด VAT</MenuItem>
                <MenuItem value="NO_VAT">ไม่จด VAT</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="ชื่อโปรไฟล์หัวบิล" value={billingProfileForm.profileName || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, profileName: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField required fullWidth label="ชื่อหัวบิล" value={billingProfileForm.billingName} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, billingName: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="เลขประจำตัวผู้เสียภาษี" value={billingProfileForm.taxId || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, taxId: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="รหัสสาขา" value={billingProfileForm.branchCode || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, branchCode: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="ชื่อสาขา" value={billingProfileForm.branchName || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, branchName: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="อีเมล" value={billingProfileForm.email || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, email: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="เบอร์โทร" value={billingProfileForm.phone || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, phone: event.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="ที่อยู่" value={billingProfileForm.addressLine1 || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, addressLine1: event.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="ที่อยู่เพิ่มเติม" value={billingProfileForm.addressLine2 || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, addressLine2: event.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="จังหวัด" value={billingProfileForm.province || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, province: event.target.value, district: '', subdistrict: '', postcode: '' })}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {provinces.map((item) => <MenuItem key={item.id} value={item.nameTh}>{item.nameTh}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="อำเภอ/เขต" value={billingProfileForm.district || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, district: event.target.value, subdistrict: '', postcode: '' })}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {districts.filter((item) => item.provinceId === provinces.find((province) => province.nameTh === billingProfileForm.province)?.id)
                  .map((item) => <MenuItem key={item.id} value={item.nameTh}>{item.nameTh}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField select fullWidth label="ตำบล/แขวง" value={billingProfileForm.subdistrict || ''} InputLabelProps={{ shrink: true }}
                onChange={(event) => setBillingProfileForm({ ...billingProfileForm, subdistrict: event.target.value, postcode: subdistricts.find((item) => item.nameTh === event.target.value)?.zipCode || '' })}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {subdistricts.filter((item) => item.districtId === districts.find((district) => district.nameTh === billingProfileForm.district)?.id)
                  .map((item) => <MenuItem key={item.id} value={item.nameTh}>{item.nameTh}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth disabled label="รหัสไปรษณีย์" value={billingProfileForm.postcode || ''} InputLabelProps={{ shrink: true }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsBillingProfileDialogOpen(false)}>{t('button.cancel')}</Button>
          <Button variant="contained" disabled={!billingProfileForm.billingName.trim()} onClick={handleAddBillingProfile}>{t('button.save')}</Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={isAddressDialogOpen}
        onClose={() => setIsAddressDialogOpen(false)}
        fullWidth
        maxWidth="sm">
        <DialogTitle>{t('customerManagement.column.address.addNew')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                name="addressType"
                select
                fullWidth
                label={t('customerManagement.column.address.type')}
                value={addressDialogFormik.values.addressType}
                onChange={addressDialogFormik.handleChange}
                onBlur={addressDialogFormik.handleBlur}
                error={Boolean(
                  addressDialogFormik.touched.addressType && addressDialogFormik.errors.addressType
                )}
                helperText={
                  addressDialogFormik.touched.addressType && addressDialogFormik.errors.addressType
                }
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="BILLING">
                  {t('customerManagement.column.addressType.billing')}
                </MenuItem>
                <MenuItem value="SHIPPING">
                  {t('customerManagement.column.addressType.shipping')}
                </MenuItem>
                <MenuItem value="OTHER">
                  {t('customerManagement.column.addressType.other')}
                </MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="label"
                type="text"
                label={t('customerManagement.column.address.label')}
                fullWidth
                value={addressDialogFormik.values.label}
                onChange={addressDialogFormik.handleChange}
                onBlur={addressDialogFormik.handleBlur}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="addressLine1"
                type="text"
                label={t('customerManagement.column.address.addressLine1')}
                fullWidth
                required
                value={addressDialogFormik.values.addressLine1}
                onChange={addressDialogFormik.handleChange}
                onBlur={addressDialogFormik.handleBlur}
                error={Boolean(
                  addressDialogFormik.touched.addressLine1 &&
                  addressDialogFormik.errors.addressLine1
                )}
                helperText={
                  addressDialogFormik.touched.addressLine1 &&
                  addressDialogFormik.errors.addressLine1
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="addressLine2"
                type="text"
                label={t('customerManagement.column.address.addressLine2')}
                fullWidth
                value={addressDialogFormik.values.addressLine2}
                onChange={addressDialogFormik.handleChange}
                onBlur={addressDialogFormik.handleBlur}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="country"
                select
                fullWidth
                label={t('customerManagement.column.address.country')}
                value={addressDialogFormik.values.country || 'TH'}
                onChange={(event) => {
                  addressDialogFormik.setFieldValue('country', event.target.value);
                  addressDialogFormik.setFieldValue('province', '');
                  addressDialogFormik.setFieldValue('district', '');
                  addressDialogFormik.setFieldValue('subdistrict', '');
                  addressDialogFormik.setFieldValue('postcode', '');
                }}
                onBlur={addressDialogFormik.handleBlur}
                error={Boolean(
                  addressDialogFormik.touched.country && addressDialogFormik.errors.country
                )}
                helperText={
                  addressDialogFormik.touched.country && addressDialogFormik.errors.country
                }
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {countries.map((option: Country) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.nameTh || option.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ display: showThaiAddressFields ? 'block' : 'none' }}>
              <TextField
                name="province"
                select
                fullWidth
                label={t('customerManagement.column.address.province')}
                value={addressDialogFormik.values.province}
                onChange={(event) => {
                  addressDialogFormik.setFieldValue('province', event.target.value);
                  addressDialogFormik.setFieldValue('district', '');
                  addressDialogFormik.setFieldValue('subdistrict', '');
                  addressDialogFormik.setFieldValue('postcode', '');
                }}
                onBlur={addressDialogFormik.handleBlur}
                error={Boolean(
                  addressDialogFormik.touched.province && addressDialogFormik.errors.province
                )}
                helperText={
                  addressDialogFormik.touched.province && addressDialogFormik.errors.province
                }
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {provinces.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {option.nameTh}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ display: showThaiAddressFields ? 'block' : 'none' }}>
              <TextField
                name="district"
                select
                fullWidth
                label={t('customerManagement.column.address.amphure')}
                value={addressDialogFormik.values.district}
                onChange={(event) => {
                  addressDialogFormik.setFieldValue('district', event.target.value);
                  addressDialogFormik.setFieldValue('subdistrict', '');
                  addressDialogFormik.setFieldValue('postcode', '');
                }}
                onBlur={addressDialogFormik.handleBlur}
                error={Boolean(
                  addressDialogFormik.touched.district && addressDialogFormik.errors.district
                )}
                helperText={
                  addressDialogFormik.touched.district && addressDialogFormik.errors.district
                }
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {districts
                  .filter((option) => option.provinceId === addressDialogFormik.values.province)
                  .map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.nameTh}
                    </MenuItem>
                  ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ display: showThaiAddressFields ? 'block' : 'none' }}>
              <TextField
                name="subdistrict"
                select
                fullWidth
                label={t('customerManagement.column.address.tumbon')}
                value={addressDialogFormik.values.subdistrict}
                onChange={(event) => {
                  const selected = subdistricts.find((item) => item.id === event.target.value);
                  addressDialogFormik.setFieldValue('subdistrict', selected?.id ?? '');
                  addressDialogFormik.setFieldValue('postcode', selected?.zipCode ?? '');
                }}
                onBlur={addressDialogFormik.handleBlur}
                error={Boolean(
                  addressDialogFormik.touched.subdistrict && addressDialogFormik.errors.subdistrict
                )}
                helperText={
                  addressDialogFormik.touched.subdistrict && addressDialogFormik.errors.subdistrict
                }
                InputLabelProps={{ shrink: true }}>
                <MenuItem value="">{t('general.clearSelected')}</MenuItem>
                {subdistricts
                  .filter((option) => option.districtId === addressDialogFormik.values.district)
                  .map((option) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.nameTh}
                    </MenuItem>
                  ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ display: showThaiAddressFields ? 'block' : 'none' }}>
              <TextField
                name="postcode"
                type="text"
                label={t('customerManagement.column.address.postalCode')}
                fullWidth
                disabled
                value={addressDialogFormik.values.postcode}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            variant="contained"
            className="btn-crimson-red"
            onClick={() => setIsAddressDialogOpen(false)}>
            {t('button.cancel')}
          </Button>
          <Button
            variant="contained"
            className="btn-emerald-green"
            onClick={handleAddressSaveClick}>
            {t('button.save')}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={isContactDialogOpen}
        onClose={() => setIsContactDialogOpen(false)}
        fullWidth
        maxWidth="sm">
        <DialogTitle>{t('customerManagement.addContact')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6} sx={{ display: showThaiAddressFields ? 'block' : 'none' }}>
              <TextField
                name="contactName"
                label={t('customerManagement.column.contactName')}
                fullWidth
                required
                value={contactDialogFormik.values.contactName}
                onChange={contactDialogFormik.handleChange}
                onBlur={contactDialogFormik.handleBlur}
                error={Boolean(
                  contactDialogFormik.touched.contactName && contactDialogFormik.errors.contactName
                )}
                helperText={
                  contactDialogFormik.touched.contactName && contactDialogFormik.errors.contactName
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="contactNumber"
                label={t('customerManagement.column.contactNumber')}
                fullWidth
                required
                value={contactDialogFormik.values.contactNumber}
                onChange={contactDialogFormik.handleChange}
                onBlur={contactDialogFormik.handleBlur}
                error={Boolean(
                  contactDialogFormik.touched.contactNumber &&
                  contactDialogFormik.errors.contactNumber
                )}
                helperText={
                  contactDialogFormik.touched.contactNumber &&
                  contactDialogFormik.errors.contactNumber
                }
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button
            variant="contained"
            className="btn-crimson-red"
            onClick={() => setIsContactDialogOpen(false)}>
            {t('button.cancel')}
          </Button>
          <Button
            variant="contained"
            className="btn-emerald-green"
            onClick={handleContactSaveClick}>
            {t('button.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Page>
  );
}
