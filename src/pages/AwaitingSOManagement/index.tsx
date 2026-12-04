/* eslint-disable prettier/prettier */
import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import { DisabledByDefault, OpenInNew, Search } from '@mui/icons-material';
import {
    Button,
    Chip,
    CircularProgress,
    Grid,
    IconButton,
    InputAdornment,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme
} from '@mui/material';
import { makeStyles } from '@mui/styles';
import { useAuth } from 'auth/AuthContext';
import { ROLES } from 'auth/roles';
import PageTitle from 'components/PageTitle';
import Paginate from 'components/Paginate';
import { GridSearchSection, GridTextField, Wrapper } from 'components/Styled';
import { useFormik } from 'formik';
import { Page } from 'layout/LayoutRoute';
import { ReactElement, useEffect, useMemo, useState } from 'react';
import { isMobileOnly } from 'react-device-detect';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useHistory, useLocation } from 'react-router-dom';
import { ROUTE_PATHS } from 'routes';
import dayjs from 'dayjs';
import { searchSalesOrdersV1 } from 'services/SaleOrder/sale-order-api';
import { SearchSalesOrderRequestV1, SalesOrderV1 } from 'services/SaleOrder/sale-order-type';
import { getSales } from 'services/Sales/sales-api';
import { SalesRecord } from 'services/Sales/sales-type';
import { getMySearchFields } from 'services/SearchField/search-field-api';
import { formatNumber } from 'utils/utils';
import { getDocumentStatusChipSx, getDocumentStatusLabel } from 'utils/documentStatus';
import { getEmployeeDisplayName } from 'utils/employeeDisplayName';

function getCustomerLabel(salesOrder: SalesOrderV1): string {
    return salesOrder.customer?.customerName || '-';
}

function getCustomerTagLabel(salesOrder: SalesOrderV1): string | null {
    return salesOrder.customer?.id || null;
}

function getSalesLabel(salesOrder: SalesOrderV1): string {
    const sales = salesOrder.saleAccount as any;
    if (!sales) return '-';

    return getEmployeeDisplayName(sales);
}

function getProcurementStatusLabel(status?: string | null): string {
    switch (status) {
        case 'NOT_READY': return 'ยังไม่พร้อมสร้าง PO';
        case 'READY_FOR_PO': return 'พร้อมสร้าง PO';
        case 'READY_FOR_PO_OVERRIDE': return 'พร้อมสร้าง PO (Override)';
        case 'PO_CREATED': return 'สร้าง PO แล้ว';
        default: return status || '-';
    }
}

const PROCUREMENT_STATUS_OPTIONS = ['NOT_READY', 'READY_FOR_PO', 'READY_FOR_PO_OVERRIDE', 'PO_CREATED'] as const;
const PO_SHIPPING_METHOD_OPTIONS = [
    'LAND',
    'SEA',
    'AIR',
    'SEA_FCL_20GP',
    'SEA_FCL_40HQ',
    'SEA_SHARE_FCL_20GP',
    'SEA_SHARE_FCL_40HQ'
];
const AWAITING_SALES_ORDER_NO_PREFIX = 'NTL-SO2026';

function toAwaitingSalesOrderNo(value?: string | null): string {
    const normalizedValue = value?.trim() || '';
    if (!normalizedValue) {
        return '';
    }

    return normalizedValue.toUpperCase().startsWith(AWAITING_SALES_ORDER_NO_PREFIX)
        ? normalizedValue.toUpperCase()
        : `${AWAITING_SALES_ORDER_NO_PREFIX}${normalizedValue}`;
}

function getDefaultDocDateRange() {
    const now = dayjs();

    // return {
    //     docDateStart: now.startOf('month').format('YYYY-MM-DD'),
    //     docDateEnd: now.endOf('month').format('YYYY-MM-DD')
    // };
    return {
        docDateStart: '',
        docDateEnd: ''
    };
}

const defaultFilter: SearchSalesOrderRequestV1 = {
    salesOrderNo: '',
    ...getDefaultDocDateRange(),
    customerId: '',
    salesId: '',
    status: null,
    urgentRequestStatus: null,
    procurementStatus: ['READY_FOR_PO', 'READY_FOR_PO_OVERRIDE'],
    shippingType: '',
    keyword: ''
};

const SCREEN_CODE = 'SALE_ORDER_LIST';

function awaitingSalesOrderFilterFromSearch(search: string, defaultFilter: SearchSalesOrderRequestV1) {
    const params = new URLSearchParams(search);
    return {
        ...defaultFilter,
        salesOrderNo: params.get('salesOrderNo') || defaultFilter.salesOrderNo || '',
        docDateStart: params.get('docDateStart') || defaultFilter.docDateStart || '',
        docDateEnd: params.get('docDateEnd') || defaultFilter.docDateEnd || '',
        customerId: params.get('customerId') || '',
        salesId: params.get('salesId') || defaultFilter.salesId || '',
        status: params.get('status') || null,
        urgentRequestStatus: params.get('urgentRequestStatus') || null,
        procurementStatus: params.get('procurementStatus')
            ? params.get('procurementStatus')!.split(',').filter(Boolean)
            : defaultFilter.procurementStatus || [],
        shippingType: params.get('shippingType') || '',
        keyword: params.get('keyword') || ''
    };
}

export default function AwaitingSalesOrderManagement(): ReactElement {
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
        }
    });

    const classes = useStyles();
    const theme = useTheme();
    const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
    const { getEmployeeId, getRole, getSalesId } = useAuth();
    const { t } = useTranslation();
    const history = useHistory();
    const location = useLocation();
    const currentRole = getRole();
    const currentSalesId = getSalesId() || getEmployeeId();
    const isSalesRole = currentRole === ROLES.SALES;
    const roleDefaultFilter = useMemo(
        () => ({
            ...defaultFilter,
            salesId: isSalesRole ? currentSalesId : ''
        }),
        [currentSalesId, isSalesRole]
    );
    const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
    const initialFilter = useMemo(
        () => awaitingSalesOrderFilterFromSearch(location.search, roleDefaultFilter),
        [location.search, roleDefaultFilter]
    );
    const [page, setPage] = useState(Number(params.get('page')) || 1);
    const [pageSize, setPageSize] = useState(Number(params.get('pageSize')) || 50);
    const [filter, setFilter] = useState<SearchSalesOrderRequestV1>(initialFilter);

    useEffect(() => {
        const nextParams = new URLSearchParams();
        nextParams.set('page', String(page));
        nextParams.set('pageSize', String(pageSize));
        Object.entries(filter).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                if (value.length) nextParams.set(key, value.join(','));
            } else if (value !== null && value !== undefined && String(value).trim()) {
                nextParams.set(key, String(value).trim());
            }
        });
        const nextSearch = `?${nextParams.toString()}`;
        if (nextSearch !== location.search) history.replace({ pathname: location.pathname, search: nextSearch });
    }, [filter, history, location.pathname, location.search, page, pageSize]);

    const { data: visibleSearchFields = [] } = useQuery(
        ['my-search-fields', SCREEN_CODE],
        () => getMySearchFields(SCREEN_CODE),
        {
            refetchOnWindowFocus: false
        }
    );

    const { data: salesOptions = [], isFetching: isSalesFetching } = useQuery(
        ['sales-options'],
        () => getSales(1, 20),
        {
            refetchOnWindowFocus: false
        }
    );

    const visibleFieldCodes = useMemo(
        () =>
            new Set(visibleSearchFields.filter((field) => field.visible).map((field) => field.fieldCode)),
        [visibleSearchFields]
    );

    const canShowField = (fieldCode: keyof SearchSalesOrderRequestV1) =>
        visibleFieldCodes.has(fieldCode);
    const openSalesOrderDetail = (salesOrderNo: string) => {
        history.push(ROUTE_PATHS.SALE_ORDER_DETAIL.replace(':id', salesOrderNo), {
            returnToList: {
                pathname: location.pathname,
                search: location.search
            }
        });
    };
    const openPurchaseOrderCreate = (salesOrderNo: string) => {
        window.open(
            ROUTE_PATHS.PURCHASE_ORDER_CREATE_FROM_SALES_ORDER.replace(':salesOrderId', salesOrderNo),
            '_blank',
            'noopener,noreferrer'
        );
    };
    const salesDropdownOptions = useMemo(() => {
        if (!isSalesRole || !currentSalesId) {
            return salesOptions;
        }

        if (salesOptions.some((sales) => sales.salesId === currentSalesId)) {
            return salesOptions;
        }

        const currentSalesOption: SalesRecord = {
            salesId: currentSalesId,
            type: null,
            name: currentSalesId,
            nickname: '',
            mobileNo: null,
            bankAccountNo: null,
            bankName: null,
            bankAccountName: null,
            team: null
        };

        return [currentSalesOption, ...salesOptions];
    }, [currentSalesId, isSalesRole, salesOptions]);

    const {
        data: salesOrderList,
        refetch: refetchSalesOrders,
        isFetching
    } = useQuery(
        ['sales-order-list', filter, page, pageSize, 'salesOrderNo', 'DESC'],
        () => searchSalesOrdersV1(filter, page, pageSize, {
            sortBy: 'salesOrderNo',
            sortDirection: 'DESC'
        }),
        {
            refetchOnWindowFocus: false,
            keepPreviousData: true
        }
    );

    const searchFormik = useFormik<SearchSalesOrderRequestV1>({
        initialValues: initialFilter,
        enableReinitialize: true,
        onSubmit: (values) => {
            const nextFilter: SearchSalesOrderRequestV1 = {
                salesOrderNo: canShowField('salesOrderNo')
                    ? toAwaitingSalesOrderNo(values.salesOrderNo)
                    : '',
                docDateStart: canShowField('docDateStart') ? values.docDateStart || '' : '',
                docDateEnd: canShowField('docDateEnd') ? values.docDateEnd || '' : '',
                customerId: canShowField('customerId') ? values.customerId?.trim() || '' : '',
                salesId: isSalesRole
                    ? currentSalesId
                    : canShowField('salesId')
                        ? values.salesId?.trim() || ''
                        : '',
                status: canShowField('status') ? values.status || null : null,
                urgentRequestStatus: values.urgentRequestStatus || null,
                procurementStatus: canShowField('procurementStatus')
                    ? values.procurementStatus || []
                    : defaultFilter.procurementStatus,
                shippingType: values.shippingType?.trim() || '',
                keyword: canShowField('keyword') ? values.keyword?.trim() || '' : ''
            };

            setPage(1);

            if (page === 1 && JSON.stringify(filter) === JSON.stringify(nextFilter)) {
                refetchSalesOrders();
                return;
            }

            setFilter(nextFilter);
        }
    });

    useEffect(() => {
        if (!isSalesRole) {
            return;
        }

        searchFormik.setFieldValue('salesId', currentSalesId, false);
        setFilter((prev) => {
            if (prev.salesId === currentSalesId) {
                return prev;
            }

            return {
                ...prev,
                salesId: currentSalesId
            };
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentSalesId, isSalesRole]);

    const handleClear = () => {
        searchFormik.resetForm();
        setPage(1);
        const nextDefaultFilter = {
            ...defaultFilter,
            salesId: isSalesRole ? currentSalesId : ''
        };

        if (page === 1 && JSON.stringify(filter) === JSON.stringify(nextDefaultFilter)) {
            refetchSalesOrders();
            return;
        }

        setFilter(nextDefaultFilter);
    };

    const rows = salesOrderList?.data?.records || [];

    const salesOrderRows = useMemo(() => {
        if (!rows.length) {
            return (
                <TableRow>
                    <TableCell colSpan={7}>
                        <div className={classes.noResultMessage}>{t('warning.noResultList')}</div>
                    </TableCell>
                </TableRow>
            );
        }

        return rows.map((salesOrder) => (
            <TableRow
                hover
                key={salesOrder.salesOrderNo}
                sx={{ cursor: 'pointer' }}
                onClick={() => openPurchaseOrderCreate(salesOrder.salesOrderNo)}>
                <TableCell align="center">
                    <Stack spacing={1} alignItems="center">
                        <Typography variant="body2">{salesOrder.salesOrderNo}</Typography>
                        <Chip
                            label={getDocumentStatusLabel(salesOrder.status, salesOrder.statusProfile)}
                            size="small"
                            sx={getDocumentStatusChipSx(salesOrder.status, salesOrder.statusProfile)}
                        />
                    </Stack>
                </TableCell>
                <TableCell align="center">{salesOrder.docDate || '-'}</TableCell>
                <TableCell>
                    <Stack alignItems="flex-start">
                        <Typography variant="body2">{getCustomerLabel(salesOrder)}</Typography>
                        {getCustomerTagLabel(salesOrder) ? (
                            <Chip
                                label={`(${getCustomerTagLabel(salesOrder)})`}
                                size="small"
                                sx={{
                                    backgroundColor: BRAND_UI.greenTint,
                                    color: BRAND_COLORS.green,
                                    fontWeight: 700
                                }}
                            />
                        ) : null}
                    </Stack>
                </TableCell>
                <TableCell align="center">{getSalesLabel(salesOrder)}</TableCell>
                <TableCell align="right">{formatNumber(salesOrder.grandTotal)}</TableCell>
                <TableCell align="center">{salesOrder.shippingType || '-'}</TableCell>
                <TableCell align="center">
                    <Stack direction="row" justifyContent="center" spacing={0.5}>
                        <Tooltip title="สร้างใบสั่งซื้อ" arrow>
                            <span>
                                <IconButton
                                    onMouseDown={(event) => event.stopPropagation()}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        openPurchaseOrderCreate(salesOrder.salesOrderNo);
                                    }}
                                    component="span">
                                    <OpenInNew />
                                </IconButton>
                            </span>
                        </Tooltip>
                    </Stack>
                </TableCell>
            </TableRow>
        ));
    }, [classes.noResultMessage, rows, t]);

    const salesOrderMobileRows = useMemo(() => {
        if (!rows.length) {
            return (
                <TableRow>
                    <TableCell>
                        <div className={classes.noResultMessage}>{t('warning.noResultList')}</div>
                    </TableCell>
                </TableRow>
            );
        }

        return rows.map((salesOrder) => (
            <TableRow
                hover
                key={salesOrder.salesOrderNo}
                sx={{ cursor: 'pointer' }}
                onClick={() => openPurchaseOrderCreate(salesOrder.salesOrderNo)}>
                <TableCell sx={{ py: 2 }}>
                    <Stack spacing={1}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                            <Typography variant="body1" fontWeight={700}>
                                {salesOrder.salesOrderNo}
                            </Typography>
                            <Chip
                                label={getDocumentStatusLabel(salesOrder.status, salesOrder.statusProfile)}
                                size="small"
                                sx={getDocumentStatusChipSx(salesOrder.status, salesOrder.statusProfile)}
                            />
                        </Stack>
                        <Typography variant="body2">{salesOrder.docDate || '-'}</Typography>
                        <Stack alignItems="flex-start">
                            <Typography variant="body2">{getCustomerLabel(salesOrder)}</Typography>
                            {getCustomerTagLabel(salesOrder) ? (
                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                                    {`(${getCustomerTagLabel(salesOrder)})`}
                                </Typography>
                            ) : null}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                            {getSalesLabel(salesOrder)}
                        </Typography>
                        <Typography variant="body1" fontWeight={700}>
                            {formatNumber(salesOrder.grandTotal)}
                        </Typography>
                        <Stack direction="row" justifyContent="flex-end">
                            <Stack direction="row" spacing={0.5}>
                                <Tooltip title="สร้างใบสั่งซื้อ" arrow>
                                    <span>
                                        <IconButton
                                            onMouseDown={(event) => event.stopPropagation()}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                openPurchaseOrderCreate(salesOrder.salesOrderNo);
                                            }}
                                            component="span">
                                            <OpenInNew />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                            </Stack>
                        </Stack>
                    </Stack>
                </TableCell>
            </TableRow>
        ));
    }, [classes.noResultMessage, rows, t]);

    return (
        <Page>
            <PageTitle title="รายการรอออกใบสั่งซื้อ" />
            <Wrapper>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    useFlexGap
                    sx={{
                        mt: 1,
                        justifyContent: { sm: 'flex-end' },
                        alignItems: { xs: 'stretch', sm: 'center' }
                    }}>
                    <Button
                        fullWidth={isDownSm}
                        variant="contained"
                        className="btn-indigo-blue"
                        startIcon={<Search />}
                        onClick={() => searchFormik.handleSubmit()}>
                        {t('button.search')}
                    </Button>
                    <Button
                        fullWidth={isDownSm}
                        variant="contained"
                        className="btn-amber-orange"
                        startIcon={<DisabledByDefault />}
                        onClick={handleClear}>
                        {t('button.clear')}
                    </Button>
                </Stack>

                <GridSearchSection container spacing={1}>
                    <Grid item xs={12}>
                        <Typography variant="h6" component="h2">
                            ค้นหาใบยืนยันสั่งซื้อ
                        </Typography>
                    </Grid>
                    {canShowField('salesOrderNo') && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth label="เลขที่เอกสาร" name="salesOrderNo"
                                value={searchFormik.values.salesOrderNo}
                                onChange={(event) =>
                                    searchFormik.setFieldValue(
                                        'salesOrderNo',
                                        event.target.value.replace(
                                            new RegExp(`^${AWAITING_SALES_ORDER_NO_PREFIX}`, 'i'),
                                            ''
                                        )
                                    )
                                }
                                InputLabelProps={{ shrink: true }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            {AWAITING_SALES_ORDER_NO_PREFIX}
                                        </InputAdornment>
                                    )
                                }} />
                        </GridTextField>
                    )}
                    {canShowField('customerId') && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth label="รหัสลูกค้า" name="customerId"
                                value={searchFormik.values.customerId} onChange={searchFormik.handleChange}
                                InputLabelProps={{ shrink: true }} />
                        </GridTextField>
                    )}
                    {(canShowField('salesId') || isSalesRole) && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth select label="รหัสเซลล์" name="salesId"
                                value={searchFormik.values.salesId} onChange={searchFormik.handleChange}
                                disabled={isSalesRole || isSalesFetching} InputLabelProps={{ shrink: true }}>
                                {!isSalesRole && <MenuItem value="">ทั้งหมด</MenuItem>}
                                {isSalesFetching ? <MenuItem disabled value="">Loading...</MenuItem> : null}
                                {!isSalesFetching && salesDropdownOptions.length === 0 ? (
                                    <MenuItem disabled value="">No sales data</MenuItem>
                                ) : null}
                                {salesDropdownOptions.map((option) => (
                                    <MenuItem key={option.salesId} value={option.salesId}>
                                        {`${option.salesId} - ${option.nickname || option.name}`}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </GridTextField>
                    )}
                    {canShowField('status') && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth select label="สถานะ" name="status" value={searchFormik.values.status}
                                onChange={searchFormik.handleChange} InputLabelProps={{ shrink: true }}>
                                <MenuItem value="">ทั้งหมด</MenuItem>
                                {['DRAFT', 'CREATED', 'ISSUED', 'SENT', 'ACCEPTED', 'REJECTED', 'CANCELLED'].map((status) => (
                                    <MenuItem key={status} value={status}>{getDocumentStatusLabel(status)}</MenuItem>
                                ))}
                            </TextField>
                        </GridTextField>
                    )}
                    <GridTextField item xs={12} sm={4} md={3}>
                        <TextField fullWidth select label="วิธีขนส่ง" name="shippingType"
                            value={searchFormik.values.shippingType || ''} onChange={searchFormik.handleChange}
                            InputLabelProps={{ shrink: true }}>
                            <MenuItem value="">ทั้งหมด</MenuItem>
                            {PO_SHIPPING_METHOD_OPTIONS.map((shippingMethod) => (
                                <MenuItem key={shippingMethod} value={shippingMethod}>
                                    {shippingMethod}
                                </MenuItem>
                            ))}
                        </TextField>
                    </GridTextField>
                    {canShowField('procurementStatus') && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth select label="สถานะจัดซื้อ" name="procurementStatus"
                                value={searchFormik.values.procurementStatus || []}
                                SelectProps={{
                                    multiple: true,
                                    renderValue: (selected) => Array.isArray(selected) && selected.length > 0
                                        ? selected.map((status) => getProcurementStatusLabel(status)).join(', ')
                                        : 'ทั้งหมด'
                                }}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    searchFormik.setFieldValue(
                                        'procurementStatus',
                                        typeof value === 'string' ? value.split(',') : value
                                    );
                                }}
                                InputLabelProps={{ shrink: true }}>
                                {PROCUREMENT_STATUS_OPTIONS.map((status) => (
                                    <MenuItem key={status} value={status}>{getProcurementStatusLabel(status)}</MenuItem>
                                ))}
                            </TextField>
                        </GridTextField>
                    )}
                    {canShowField('docDateStart') && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth type="date" label="วันที่เอกสารเริ่มต้น" name="docDateStart"
                                value={searchFormik.values.docDateStart} onChange={searchFormik.handleChange}
                                InputLabelProps={{ shrink: true }} />
                        </GridTextField>
                    )}
                    {canShowField('docDateEnd') && (
                        <GridTextField item xs={12} sm={4} md={3}>
                            <TextField fullWidth type="date" label="วันที่เอกสารสิ้นสุด" name="docDateEnd"
                                value={searchFormik.values.docDateEnd} onChange={searchFormik.handleChange}
                                InputLabelProps={{ shrink: true }} />
                        </GridTextField>
                    )}
                    {canShowField('keyword') && (
                        <GridTextField item xs={12} sm={8} md={6}>
                            <TextField fullWidth label="คำค้นหา" name="keyword" placeholder="เลข SO, ชื่อลูกค้า, ชื่อสินค้า"
                                value={searchFormik.values.keyword} onChange={searchFormik.handleChange}
                                InputLabelProps={{ shrink: true }} />
                        </GridTextField>
                    )}
                </GridSearchSection>

                {isMobileOnly ? (
                    <GridSearchSection container>
                        <TableContainer>
                            <Table id="sales_order_list___table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            ใบยืนยันสั่งซื้อ
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {isFetching ? (
                                        <TableRow>
                                            <TableCell align="center">
                                                <CircularProgress />
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        salesOrderMobileRows
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </GridSearchSection>
                ) : (
                    <GridSearchSection container>
                        <TableContainer>
                            <Table id="sales_order_list___table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            เลขที่เอกสาร
                                        </TableCell>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            วันที่เอกสาร
                                        </TableCell>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            ลูกค้า
                                        </TableCell>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            เซลล์ที่ดูแล
                                        </TableCell>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            ยอดรวม
                                        </TableCell>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            วิธีขนส่ง
                                        </TableCell>
                                        <TableCell align="center" className={classes.tableHeader}>
                                            Action
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {isFetching ? (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center">
                                                <CircularProgress />
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        salesOrderRows
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </GridSearchSection>
                )}

                <GridSearchSection container>
                    <Grid item xs={12}>
                        <Paginate
                            pagination={salesOrderList?.data.pagination}
                            page={page}
                            pageSize={pageSize}
                            setPage={setPage}
                            setPageSize={setPageSize}
                            refetch={refetchSalesOrders}
                            totalRecords={salesOrderList?.data.pagination.totalRecords}
                            isShow
                        />
                    </Grid>
                </GridSearchSection>
            </Wrapper>
        </Page>
    );
}
