import { Avatar, Stack, Typography } from '@mui/material';
import { TransportProvider } from 'services/Transport/transport-config-api';

const providerLogoDomain: Record<TransportProvider, string> = {
  LALAMOVE: 'lalamove.com',
  DELIVEREE: 'deliveree.com'
};

const providerLabel: Record<TransportProvider, string> = {
  LALAMOVE: 'Lalamove',
  DELIVEREE: 'Deliveree'
};

interface TransportProviderLogoProps {
  provider: TransportProvider;
  showLabel?: boolean;
}

export default function TransportProviderLogo({
  provider,
  showLabel = true
}: TransportProviderLogoProps) {
  const label = providerLabel[provider] || provider;
  const logoUrl = `https://logoapi.sh/${providerLogoDomain[provider]}.svg`;

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Avatar
        variant="rounded"
        src={logoUrl}
        alt={`${label} logo`}
        imgProps={{
          loading: 'lazy',
          onError: (event) => {
            event.currentTarget.style.display = 'none';
          }
        }}
        sx={{
          width: 36,
          height: 36,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider'
        }}>
        {label.charAt(0)}
      </Avatar>
      {showLabel ? <Typography variant="body2">{label}</Typography> : null}
    </Stack>
  );
}
