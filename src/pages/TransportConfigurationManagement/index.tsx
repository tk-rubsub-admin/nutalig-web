import {
  Add,
  CheckCircle,
  Edit,
  ErrorOutline,
  NetworkCheck,
  Visibility
} from '@mui/icons-material';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import ConfirmDialog from 'components/ConfirmDialog';
import LoadingDialog from 'components/LoadingDialog';
import PageTitle from 'components/PageTitle';
import { Wrapper } from 'components/Styled';
import TransportProviderLogo from 'components/TransportProviderLogo';
import { Page } from 'layout/LayoutRoute';
import { usePermissions } from 'auth/PermissionContext';
import { PERMISSIONS } from 'auth/permissions';
import {
  createTransportConfiguration,
  listTransportConfigurations,
  TransportConfiguration,
  TransportConfigurationRequest,
  testTransportConfiguration,
  updateTransportConfiguration
} from 'services/Transport/transport-config-api';
import { BRAND_COLORS } from 'theme/brandTokens';
import { makeStyles } from '@mui/styles';

const empty: TransportConfigurationRequest = {
  provider: 'LALAMOVE',
  accountCode: 'DEFAULT',
  enabled: false,
  baseUrl: '',
  market: 'TH',
  settingsJson: ''
};
export default function TransportConfigurationManagement() {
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
  const permissions = usePermissions();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<TransportConfiguration | null>(null);
  const [form, setForm] = useState(empty);
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState<number | null>(null);
  const query = useQuery(
    ['transport-configurations'],
    listTransportConfigurations,
    { refetchOnWindowFocus: false }
  );
  const canEdit =
    permissions.has(PERMISSIONS.TRANSPORT_CONFIG_CREATE) ||
    permissions.has(PERMISSIONS.TRANSPORT_CONFIG_EDIT);
  const canTest = permissions.has(PERMISSIONS.TRANSPORT_CONFIG_EDIT);
  const openCreate = () => {
    setSelected(null);
    setForm(empty);
    setOpen(true);
  };
  const openEdit = (item: TransportConfiguration) => {
    setSelected(item);
    setForm({
      provider: item.provider,
      accountCode: item.accountCode,
      enabled: item.enabled,
      baseUrl: item.baseUrl,
      market: item.market || '',
      settingsJson: item.settingsJson || ''
    });
    setOpen(true);
  };
  const save = async () => {
    setSaving(true);
    try {
      if (selected) await updateTransportConfiguration(selected.id, form);
      else await createTransportConfiguration(form);
      toast.success('บันทึก Configuration แล้ว');
      setOpen(false);
      setConfirm(false);
      await client.invalidateQueries(['transport-configurations']);
    } catch {
      toast.error('บันทึก Configuration ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };
  const testConnection = async (id: number) => {
    setTestingId(id);
    try {
      const result = await testTransportConfiguration(id);
      await client.invalidateQueries(['transport-configurations']);
      if (result.lastTestStatus === 'SUCCESS') toast.success('เชื่อมต่อขนส่งสำเร็จ');
      else toast.error(result.lastTestError || 'ทดสอบการเชื่อมต่อไม่สำเร็จ');
    } catch {
      toast.error('ไม่สามารถทดสอบการเชื่อมต่อได้');
    } finally {
      setTestingId(null);
    }
  };
  const clearSecretForEdit = (field: 'apiKey' | 'apiSecret') => {
    if (selected && ((field === 'apiKey' && selected.apiKeyConfigured) || (field === 'apiSecret' && selected.apiSecretConfigured)) && !form[field]) {
      setForm({ ...form, [field]: '' });
    }
  };
  return (
    <Page>
      <PageTitle title="Transport" />
      <Wrapper>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h5" fontWeight={700}>
              ตั้งค่า Transport
            </Typography>
            {permissions.has(PERMISSIONS.TRANSPORT_CONFIG_CREATE) ? (
              <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                เพิ่ม Transport
              </Button>
            ) : null}
          </Stack>
          <Table component={Paper} variant="outlined">
            <TableHead>
              <TableRow>
                <TableCell className={classes.tableHeader}>Provider</TableCell>
                <TableCell className={classes.tableHeader}>Account</TableCell>
                <TableCell className={classes.tableHeader}>Market</TableCell>
                <TableCell className={classes.tableHeader}>สถานะ</TableCell>
                <TableCell className={classes.tableHeader}>Secret</TableCell>
                <TableCell className={classes.tableHeader}>ผลทดสอบ</TableCell>
                <TableCell className={classes.tableHeader} align="center">
                  ดำเนินการ
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {query.data?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <TransportProviderLogo provider={item.provider} />
                  </TableCell>
                  <TableCell>{item.accountCode}</TableCell>
                  <TableCell>{item.market || '-'}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={item.enabled ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                      color={item.enabled ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      <Chip size="small" label={item.apiKeyConfigured ? 'API Key' : '-'} />
                      <Chip size="small" label={item.apiSecretConfigured ? 'Secret' : '-'} />
                    </Stack>
                  </TableCell>
                  <TableCell align="center">
                    {item.lastTestStatus === 'SUCCESS' ? (
                      <Chip
                        size="small"
                        color="success"
                        icon={<CheckCircle />}
                        label="เชื่อมต่อได้"
                      />
                    ) : item.lastTestStatus === 'FAILED' ? (
                      <Chip
                        size="small"
                        color="error"
                        icon={<ErrorOutline />}
                        label="เชื่อมต่อไม่ได้"
                      />
                    ) : (
                      <Chip size="small" label="ยังไม่ทดสอบ" />
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      {canTest ? (
                        <Button
                          size="small"
                          startIcon={<NetworkCheck />}
                          disabled={testingId === item.id}
                          onClick={() => void testConnection(item.id)}>
                          {testingId === item.id ? 'กำลังทดสอบ...' : 'Test Connection'}
                        </Button>
                      ) : null}
                      {canEdit ? (
                        <Button size="small" startIcon={<Edit />} onClick={() => openEdit(item)}>
                          แก้ไข
                        </Button>
                      ) : (
                        <Visibility fontSize="small" />
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {query.isLoading ? <Typography>กำลังโหลด...</Typography> : null}
          {query.isError ? (
            <Typography color="error">ไม่สามารถโหลด Configuration ได้</Typography>
          ) : null}
        </Stack>
      </Wrapper>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selected ? 'แก้ไข' : 'เพิ่ม'} Transport Configuration</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Provider"
                value={form.provider}
                disabled={Boolean(selected)}
                InputLabelProps={{ shrink: true }}
                onChange={(e) =>
                  setForm({ ...form, provider: e.target.value as 'DELIVEREE' | 'LALAMOVE' })
                }>
                <MenuItem value="LALAMOVE">
                  <TransportProviderLogo provider="LALAMOVE" />
                </MenuItem>
                <MenuItem value="DELIVEREE">
                  <TransportProviderLogo provider="DELIVEREE" />
                </MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Account Code"
                value={form.accountCode}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setForm({ ...form, accountCode: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Market"
                value={form.market}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setForm({ ...form, market: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Base URL"
                value={form.baseUrl}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={4}
                label="Provider Settings (JSON)"
                placeholder='{"vehicleTypeIds": [21, 22], "serviceTypes": ["CAR", "VAN"]}'
                value={form.settingsJson || ''}
                InputLabelProps={{ shrink: true }}
                onChange={(e) => setForm({ ...form, settingsJson: e.target.value })}
                helperText="เก็บเฉพาะค่าตั้งค่าของ Provider ที่ไม่ใช่ Secret"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="password"
                InputLabelProps={{ shrink: true }}
                label="API Key (กรอกเมื่อต้องการเปลี่ยน)"
                value={selected?.apiKeyConfigured && !form.apiKey ? '************' : form.apiKey || ''}
                onFocus={() => clearSecretForEdit('apiKey')}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="password"
                InputLabelProps={{ shrink: true }}
                label="API Secret (กรอกเมื่อต้องการเปลี่ยน)"
                value={selected?.apiSecretConfigured && !form.apiSecret ? '************' : form.apiSecret || ''}
                onFocus={() => clearSecretForEdit('apiSecret')}
                onChange={(e) => setForm({ ...form, apiSecret: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="password"
                InputLabelProps={{ shrink: true }}
                label="Webhook Secret (กรอกเมื่อต้องการเปลี่ยน)"
                onChange={(e) => setForm({ ...form, webhookSecret: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="สถานะ"
                InputLabelProps={{ shrink: true }}
                value={form.enabled ? 'true' : 'false'}
                onChange={(e) => setForm({ ...form, enabled: e.target.value === 'true' })}>
                <MenuItem value="true">เปิดใช้งาน</MenuItem>
                <MenuItem value="false">ปิดใช้งาน</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>ยกเลิก</Button>
          <Button
            variant="contained"
            disabled={saving || !form.accountCode || !form.baseUrl}
            onClick={() => setConfirm(true)}>
            บันทึก
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={confirm}
        title="ยืนยันบันทึก Configuration"
        message="ระบบจะบันทึกค่าการเชื่อมต่อจริงแบบเข้ารหัสและจะไม่แสดง Secret กลับมา"
        confirmText="ยืนยัน"
        cancelText="ยกเลิก"
        isShowCancelButton
        isShowConfirmButton
        confirmDisabled={saving}
        onCancel={() => setConfirm(false)}
        onConfirm={() => void save()}
      />
      <LoadingDialog open={saving} />
    </Page>
  );
}
