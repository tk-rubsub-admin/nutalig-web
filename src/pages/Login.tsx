import { alpha } from '@mui/material/styles';
import { BRAND_COLORS, BRAND_UI } from 'theme/brandTokens';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import CssBaseline from '@mui/material/CssBaseline';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from 'auth/AuthContext';
import LoadingDialog from 'components/LoadingDialog';
import { getLineLoginUrl } from 'services/Line/line-api';

export default function SignInSide(): JSX.Element {
  const theme = useTheme();
  const isDownSm = useMediaQuery(theme.breakpoints.down('sm'));
  const location = useLocation<{ from?: { pathname?: string; search?: string; hash?: string } }>();
  const auth = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const [isOpenLoading, setIsOpenLoading] = useState(false);
  const [dialogMessage, setDialogMessage] = useState<string>();
  const [isEmailConsentChecked, setIsEmailConsentChecked] = useState(false);
  const [useTemporaryLogin, setUseTemporaryLogin] = useState(false);
  const [temporaryUsername, setTemporaryUsername] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const reason = query.get('reason');

    if (reason !== 'session-replaced') {
      return;
    }

    setDialogMessage(
      'บัญชีนี้ถูกเข้าสู่ระบบจากอุปกรณ์อื่นแล้ว ระบบจึงออกจากระบบเครื่องนี้อัตโนมัติ'
    );
    setOpenDialog(true);
    sessionStorage.removeItem('nutalig:forced-logout');

    query.delete('reason');
    const nextQuery = query.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}`;
    window.history.replaceState({}, document.title, nextUrl);
  }, []);

  const handleLineLogin = async () => {
    if (!isEmailConsentChecked) {
      setDialogMessage('กรุณายืนยันการยินยอมใช้อีเมลก่อนเข้าสู่ระบบด้วย LINE');
      setOpenDialog(true);
      return;
    }

    setIsOpenLoading(true);

    try {
      const from = location.state?.from;
      const redirect =
        from?.pathname && from.pathname !== '/login'
          ? `${from.pathname}${from.search || ''}${from.hash || ''}`
          : undefined;
      const loginUrl = await getLineLoginUrl(redirect);
      window.location.href = loginUrl;
    } catch (error) {
      console.error('line login init failed', error);
      setDialogMessage('ไม่สามารถเริ่มต้นการเข้าสู่ระบบด้วย LINE ได้');
      setOpenDialog(true);
      setIsOpenLoading(false);
    }
  };

  const handleTemporaryLogin = async () => {
    setIsOpenLoading(true);
    try {
      await toast.promise(
        auth.temporaryLogin({
          username: temporaryUsername,
          password: temporaryPassword,
          deviceType: isDownSm ? 'MOBILE' : 'DESKTOP'
        }),
        {
          loading: 'กำลังเข้าสู่ระบบ',
          success: 'เข้าสู่ระบบสำเร็จ',
          error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือหมดอายุแล้ว'
        }
      );
      window.location.href = '/';
    } finally {
      setIsOpenLoading(false);
    }
  };

  return (
    <>
      <Box
        component="main"
        sx={{
          minHeight: '100vh',
          width: '100vw',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 1.5, sm: 2.5 },
          py: { xs: 2, sm: 3 },
          m: 0,
          background: BRAND_COLORS.ivory
        }}>
        <CssBaseline />
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 440,
            borderRadius: { xs: '24px', sm: '28px' },
            border: `1px solid ${BRAND_COLORS.sand}`,
            boxShadow: `0 28px 70px ${alpha(BRAND_COLORS.charcoal, 0.1)}, 0 10px 28px ${alpha(
              BRAND_COLORS.charcoal,
              0.05
            )}`,
            background: BRAND_UI.surface,
            overflow: 'hidden',
            position: 'relative',
            alignSelf: { xs: 'stretch', sm: 'center' },
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '6px',
              background: BRAND_COLORS.green
            }
          }}>
          <Box
            sx={{
              px: { xs: 2.25, sm: 5.5 },
              py: { xs: 3, sm: 6.5 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
            <Typography
              sx={{
                mb: { xs: 1.75, sm: 2.5 },
                color: 'text.secondary',
                fontSize: { xs: '0.68rem', sm: '0.74rem' },
                fontWeight: 700,
                letterSpacing: { xs: '0.18em', sm: '0.22em' },
                textTransform: 'uppercase'
              }}>
              Nutalig Portal
            </Typography>
            <Avatar
              src="/logo_nutalig.jpg"
              alt="Nutalig Logo"
              sx={{
                mb: { xs: 2.25, sm: 3 },
                width: { xs: 92, sm: 132 },
                height: { xs: 92, sm: 132 },
                bgcolor: 'transparent',
                border: `1px solid ${BRAND_COLORS.sand}`,
                boxShadow: `0 14px 34px ${alpha(BRAND_COLORS.charcoal, 0.08)}`
              }}
            />
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                mb: 0.75,
                color: 'primary.main',
                letterSpacing: '-0.02em',
                fontSize: { xs: '1.45rem', sm: '1.75rem' }
              }}>
              เข้าสู่ระบบ
            </Typography>
            {!useTemporaryLogin && (
              <>
                <Typography
                  color="text.secondary"
                  sx={{
                    mb: { xs: 2.25, sm: 3 },
                    textAlign: 'center',
                    maxWidth: { xs: '100%', sm: 280 },
                    px: { xs: 0.5, sm: 0 },
                    lineHeight: 1.7,
                    fontSize: { xs: '0.92rem', sm: '1rem' },
                    color: 'text.secondary'
                  }}>
                  เข้าสู่ระบบเพื่อใช้งานระบบ ผ่านบัญชี LINE ของคุณ
                </Typography>
                <Box
                  sx={{
                    width: '100%',
                    mb: { xs: 2.25, sm: 3 },
                    p: { xs: 1.5, sm: 2.25 },
                    borderRadius: { xs: 2.5, sm: 3 },
                    border: `1px solid ${BRAND_COLORS.sand}`,
                    background: BRAND_UI.sandTint
                  }}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      color: 'primary.main',
                      mb: 1,
                      fontSize: { xs: '0.98rem', sm: '1rem' }
                    }}>
                    การขอใช้อีเมลจากบัญชี LINE
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.7,
                      mb: 0.75,
                      fontSize: { xs: '0.84rem', sm: '0.875rem' }
                    }}>
                    ระบบจะขออีเมลจากบัญชี LINE ของคุณเพื่อใช้สำหรับระบุตัวตนผู้ใช้งาน
                    และผูกบัญชีสำหรับเข้าสู่ระบบ Nutalig Portal
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.7,
                      mb: 0.75,
                      fontSize: { xs: '0.84rem', sm: '0.875rem' }
                    }}>
                    อีเมลจะถูกใช้เพื่อ:
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.7,
                      fontSize: { xs: '0.84rem', sm: '0.875rem' }
                    }}>
                    1. ตรวจสอบและยืนยันตัวตนผู้ใช้งาน
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.7,
                      fontSize: { xs: '0.84rem', sm: '0.875rem' }
                    }}>
                    2. เชื่อมบัญชี LINE กับบัญชีผู้ใช้งานในระบบ
                  </Typography>
                </Box>
                <FormControlLabel
                  sx={{
                    alignSelf: 'stretch',
                    alignItems: 'flex-start',
                    mb: { xs: 2.5, sm: 3 },
                    mx: 0,
                    gap: 0.5,
                    '& .MuiFormControlLabel-label': {
                      fontSize: { xs: '0.84rem', sm: '0.92rem' },
                      color: 'text.primary',
                      lineHeight: 1.6
                    }
                  }}
                  control={
                    <Checkbox
                      checked={isEmailConsentChecked}
                      onChange={(event) => setIsEmailConsentChecked(event.target.checked)}
                      sx={{
                        mt: isDownSm ? -0.25 : 0,
                        color: 'primary.main',
                        '&.Mui-checked': {
                          color: 'primary.main'
                        }
                      }}
                    />
                  }
                  label="ฉันยินยอมให้ระบบเข้าถึงอีเมลจากบัญชี LINE ของฉันตามวัตถุประสงค์ข้างต้น"
                />
                <Button
                  onClick={handleLineLogin}
                  variant="contained"
                  disabled={!isEmailConsentChecked}
                  sx={{
                    backgroundColor: '#06c755',
                    color: BRAND_COLORS.ivory,
                    '&.Mui-disabled': {
                      backgroundColor: BRAND_UI.sandTint,
                      color: BRAND_UI.disabledText,
                      boxShadow: 'none'
                    },
                    borderRadius: '999px',
                    px: { xs: 2.5, sm: 5 },
                    py: { xs: 1.45, sm: 1.55 },
                    minWidth: { xs: '100%', sm: 240 },
                    width: { xs: '100%', sm: 'auto' },
                    fontWeight: 700,
                    fontSize: { xs: '0.94rem', sm: '0.98rem' },
                    letterSpacing: '0.01em',
                    boxShadow: '0 12px 28px rgba(6, 199, 85, 0.22)',
                    '&:hover': {
                      backgroundColor: '#06b34c',
                      boxShadow: '0 16px 32px rgba(6, 199, 85, 0.28)'
                    }
                  }}>
                  Login with LINE
                </Button>
              </>
            )}
            <Button
              variant="text"
              sx={{ mt: 1 }}
              onClick={() => setUseTemporaryLogin((value) => !value)}>
              {useTemporaryLogin ? 'กลับไปเข้าสู่ระบบด้วย LINE' : 'เข้าสู่ระบบด้วยบัญชีชั่วคราว'}
            </Button>
            {useTemporaryLogin ? (
              <Box sx={{ width: '100%', mt: 1 }}>
                <TextField
                  fullWidth
                  margin="dense"
                  label="ชื่อผู้ใช้ชั่วคราว"
                  value={temporaryUsername}
                  onChange={(event) => setTemporaryUsername(event.target.value)}
                />
                <TextField
                  fullWidth
                  margin="dense"
                  type="password"
                  label="รหัสผ่าน"
                  value={temporaryPassword}
                  onChange={(event) => setTemporaryPassword(event.target.value)}
                />
                <Button
                  fullWidth
                  variant="contained"
                  sx={{ mt: 1 }}
                  disabled={!temporaryUsername || !temporaryPassword || isOpenLoading}
                  onClick={() => void handleTemporaryLogin()}>
                  เข้าสู่ระบบ
                </Button>
              </Box>
            ) : null}
          </Box>
        </Paper>
      </Box>
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>เกิดข้อผิดพลาด</DialogTitle>
        <DialogContent>
          <DialogContentText>{dialogMessage}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setOpenDialog(false)} autoFocus>
            Ok
          </Button>
        </DialogActions>
      </Dialog>
      <LoadingDialog open={isOpenLoading} />
    </>
  );
}
