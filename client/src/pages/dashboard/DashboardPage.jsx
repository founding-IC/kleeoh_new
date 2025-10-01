import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import Layout from '../../components/layout/Layout';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import LoadingScreen from '../../components/ui/LoadingScreen';
import { loadFeatureFlags } from '../../store/slices/featureFlagSlice';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { loading: authLoading, user } = useSelector((state) => state.auth);
  const { loading: flagsLoading } = useSelector((state) => state.featureFlags);

  useEffect(() => {
    // Load feature flags when user is available
    if (user) {
      dispatch(loadFeatureFlags());
    }
  }, [dispatch, user]);

  if (authLoading || flagsLoading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  return (
    <>
      <Helmet>
        <title>Dashboard - Kleeoh HMS</title>
      </Helmet>
      <Layout>
        <DashboardLayout />
      </Layout>
    </>
  );
};

export default DashboardPage;