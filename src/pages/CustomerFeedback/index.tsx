import { Alert, Box, Button, CircularProgress, Rating, Stack, TextField, Typography } from '@mui/material';
import PageTitle from 'components/PageTitle';
import { Wrapper } from 'components/Styled';
import { Page } from 'layout/LayoutRoute';
import { useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { useParams } from 'react-router-dom';
import { getPublicCustomerFeedback, submitCustomerFeedback } from 'services/CustomerFeedback/customer-feedback-api';

export default function CustomerFeedback(): JSX.Element {
  const { token } = useParams<{ token: string }>();
  const [rating, setRating] = useState<number | null>(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const surveyQuery = useQuery(['public-customer-feedback', token], () => getPublicCustomerFeedback(token), {
    retry: false,
    refetchOnWindowFocus: false
  });
  const submitMutation = useMutation(() => submitCustomerFeedback(token, { rating: rating || 0, comment }), {
    onSuccess: () => setSubmitted(true)
  });

  if (submitted) {
    return (
      <Page>
        <PageTitle title="ขอบคุณสำหรับความคิดเห็น" />
        <Wrapper>
          <Alert severity="success">ระบบบันทึกความคิดเห็นของคุณเรียบร้อยแล้ว</Alert>
        </Wrapper>
      </Page>
    );
  }

  if (surveyQuery.isLoading) {
    return <CircularProgress />;
  }

  if (surveyQuery.isError || !surveyQuery.data) {
    return (
      <Page>
        <PageTitle title="Customer Feedback" />
        <Wrapper><Alert severity="error">ไม่พบแบบสอบถามนี้ หรือแบบสอบถามหมดอายุแล้ว</Alert></Wrapper>
      </Page>
    );
  }

  return (
    <Page>
      <PageTitle title="Customer Feedback" />
      <Wrapper>
        <Stack spacing={2} sx={{ maxWidth: 640, mx: 'auto' }}>
          <Typography variant="h5" fontWeight={700}>ขอความคิดเห็นจากการใช้บริการ NUTALIG</Typography>
          <Typography color="text.secondary">
            Sales Order: {surveyQuery.data.salesOrderNo}
            {surveyQuery.data.customerName ? ` · ${surveyQuery.data.customerName}` : ''}
          </Typography>
          <Box>
            <Typography gutterBottom>โดยรวมแล้ว คุณพึงพอใจกับบริการของเรามากน้อยเพียงใด?</Typography>
            <Rating value={rating} onChange={(_, value) => setRating(value)} size="large" />
          </Box>
          <TextField
            label="ความคิดเห็นเพิ่มเติม"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            multiline
            minRows={4}
            inputProps={{ maxLength: 2000 }}
          />
          {submitMutation.isError ? <Alert severity="error">ส่งความคิดเห็นไม่สำเร็จ กรุณาลองใหม่</Alert> : null}
          <Button
            variant="contained"
            disabled={!rating || submitMutation.isLoading}
            onClick={() => submitMutation.mutate()}
          >
            {submitMutation.isLoading ? 'กำลังบันทึก...' : 'ส่งความคิดเห็น'}
          </Button>
        </Stack>
      </Wrapper>
    </Page>
  );
}
