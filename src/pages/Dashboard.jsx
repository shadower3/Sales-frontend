import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  useTheme,
  Chip,
  IconButton,
  Tooltip,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  AttachMoney,
  ShoppingCart,
  Inventory,
  Receipt,
  MoreVert,
  Visibility,
  Download,
  Refresh,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Circle,
  Error as ErrorIcon,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import axiosInstance from '../utils/axios';
import { useToast } from '../hooks/useToast';
import { useCurrency } from '../hooks/useCurrency';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const StatCard = ({ title, value, change, icon, color, subtitle, loading, error }) => {
  const theme = useTheme();
  
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card
          sx={{
            height: '100%',
            width: '100%',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          }}
        >
          <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress size={40} />
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card
          sx={{
            height: '100%',
            width: '100%',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          }}
        >
          <CardContent sx={{ p: 3, textAlign: 'center' }}>
            <ErrorIcon sx={{ color: theme.palette.error.main, fontSize: 40, mb: 1 }} />
            <Typography variant="body2" color="error">
              Failed to load data
            </Typography>
          </CardContent>
        </Card>
      </motion.div>
    );
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card
        sx={{
          height: '100%',
          width: '100%',
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: '0 16px 40px 0 rgba(31, 38, 135, 0.45)',
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {title}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: color }}>
                {value}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            <Avatar
              sx={{
                background: `linear-gradient(135deg, ${color}20, ${color}40)`,
                color: color,
                width: 56,
                height: 56,
              }}
            >
              {icon}
            </Avatar>
          </Box>
          
          {change !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {change > 0 ? (
                <TrendingUpIcon sx={{ color: theme.palette.success.main, fontSize: 16 }} />
              ) : (
                <TrendingDownIcon sx={{ color: theme.palette.error.main, fontSize: 16 }} />
              )}
              <Typography
                variant="body2"
                sx={{
                  color: change > 0 ? theme.palette.success.main : theme.palette.error.main,
                  fontWeight: 600,
                }}
              >
                {Math.abs(change)}% from last month
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const ChartCard = ({ title, children, actions, loading, error, emptyMessage }) => {
  const theme = useTheme();

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card
          sx={{
            height: '100%',
            width: '100%',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {title}
              </Typography>
              {actions && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {actions}
                </Box>
              )}
            </Box>
            <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={40} />
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card
          sx={{
            height: '100%',
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {title}
              </Typography>
              {actions && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {actions}
                </Box>
              )}
            </Box>
            <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              <ErrorIcon sx={{ color: theme.palette.error.main, fontSize: 40, mb: 2 }} />
              <Typography variant="body1" color="error" align="center">
                Failed to load chart data
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
                {error}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card
        sx={{
          height: '100%',
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
            {actions && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                {actions}
              </Box>
            )}
          </Box>
          {children || (
            <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="h6" color="text.secondary">
                {emptyMessage || 'No data available'}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function Dashboard() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useToast();
  const { format: formatCurrency } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    sales: { total: 0, growth: 0, loading: true, error: null },
    products: { count: 0, growth: 0, loading: true, error: null },
    expenses: { total: 0, growth: 0, loading: true, error: null },
    profit: { total: 0, growth: 0, loading: true, error: null },
  });
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [chartsError, setChartsError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      let salesTotal = 0;
      let salesGrowth = 0;
      let expensesTotal = 0;
      let expensesGrowth = 0;
      let productsCount = 0;
      let productsGrowth = 0;

      // Fetch sales stats
      try {
        const salesResponse = await axiosInstance.get('/sales/stats/sales?period=month');
        salesTotal = salesResponse.data.total || 0;
        salesGrowth = salesResponse.data.growth || 0;
        setStats(prev => ({
          ...prev,
          sales: {
            total: salesTotal,
            growth: salesGrowth,
            loading: false,
            error: null
          }
        }));
      } catch (error) {
        setStats(prev => ({
          ...prev,
          sales: {
            total: 0,
            growth: 0,
            loading: false,
            error: error.response?.data?.error || 'Failed to load sales data'
          }
        }));
      }

      // Fetch product count and growth
      try {
        const productsResponse = await axiosInstance.get('/sales/stats/products/count');
        const productsGrowthResponse = await axiosInstance.get('/sales/stats/products/growth?period=month');
        productsCount = productsResponse.data.count || 0;
        productsGrowth = productsGrowthResponse.data.growth || 0;
        setStats(prev => ({
          ...prev,
          products: {
            count: productsCount,
            growth: productsGrowth,
            loading: false,
            error: null
          }
        }));
      } catch (error) {
        setStats(prev => ({
          ...prev,
          products: {
            count: 0,
            growth: 0,
            loading: false,
            error: error.response?.data?.error || 'Failed to load product data'
          }
        }));
      }

      // Fetch expenses stats
      try {
        const expensesResponse = await axiosInstance.get('/expenses/stats/expenses?period=month');
        expensesTotal = expensesResponse.data.total || 0;
        expensesGrowth = expensesResponse.data.growth || 0;
        setStats(prev => ({
          ...prev,
          expenses: {
            total: expensesTotal,
            growth: expensesGrowth,
            loading: false,
            error: null
          }
        }));
      } catch (error) {
        setStats(prev => ({
          ...prev,
          expenses: {
            total: 0,
            growth: 0,
            loading: false,
            error: error.response?.data?.error || 'Failed to load expense data'
          }
        }));
      }

      // Calculate profit based on current sales and expenses
      const profitTotal = salesTotal - expensesTotal;
      
      // Calculate profit growth (simplified calculation)
      const profitGrowth = salesTotal > 0 ? ((profitTotal / salesTotal) * 100) : 0;

      setStats(prev => ({
        ...prev,
        profit: {
          total: profitTotal,
          growth: profitGrowth,
          loading: false,
          error: null
        }
      }));

    } catch (error) {
      setError('Failed to load dashboard data');
      enqueueSnackbar('Failed to load dashboard data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchChartsData = async () => {
    try {
      setChartsLoading(true);
      setChartsError(null);

      console.log('Fetching charts data...');

      // Fetch sales analytics
      const analyticsResponse = await axiosInstance.get('/sales/analytics/sales');
      
      console.log('Sales analytics response:', analyticsResponse.data);
      
      // Transform daily sales data for charts
      const transformedSalesData = analyticsResponse.data.dailySales?.map(item => ({
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sales: item.total,
        count: item.count
      })) || [];

      console.log('Transformed sales data:', transformedSalesData);

      // Transform category data for pie chart
      const transformedCategoryData = analyticsResponse.data.salesByCategory?.map(item => ({
        name: item._id,
        value: item.totalRevenue,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      })) || [];

      console.log('Transformed category data:', transformedCategoryData);

      setSalesData(transformedSalesData);
      setCategoryData(transformedCategoryData);

      // Fetch recent sales
      const recentSalesResponse = await axiosInstance.get('/sales?limit=5');
      console.log('Recent sales response:', recentSalesResponse.data);
      setRecentSales(recentSalesResponse.data || []);

    } catch (error) {
      console.error('Error fetching charts data:', error);
      setChartsError(error.response?.data?.error || 'Failed to load chart data');
      enqueueSnackbar('Failed to load chart data', { variant: 'error' });
    } finally {
      setChartsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchChartsData();
  }, []);

  const handleRefresh = () => {
    fetchStats();
    fetchChartsData();
    enqueueSnackbar('Dashboard refreshed', { variant: 'success' });
  };

  // Navigation handlers for Quick Actions
  const handleNewSale = () => {
    navigate('/sales');
  };

  const handleAddProduct = () => {
    navigate('/products');
  };

  const handleRecordExpense = () => {
    navigate('/expenses');
  };

  const handleViewReports = () => {
    navigate('/reports');
  };

  // Export functionality
  const handleExportReport = async () => {
    try {
      enqueueSnackbar('Generating report...', { variant: 'info' });

      // Create a simple CSV export with current dashboard data
      const csvData = [
        ['Metric', 'Value', 'Growth'],
        ['Total Sales', stats.sales.total, `${stats.sales.growth}%`],
        ['Total Products', stats.products.count, `${stats.products.growth}%`],
        ['Total Expenses', stats.expenses.total, `${stats.expenses.growth}%`],
        ['Net Profit', stats.profit.total, `${stats.profit.growth}%`],
      ];

      // Convert to CSV string
      const csvContent = csvData.map(row => row.join(',')).join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `dashboard-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      enqueueSnackbar('Report exported successfully!', { variant: 'success' });
    } catch (error) {
      console.error('Export error:', error);
      enqueueSnackbar('Failed to export report', { variant: 'error' });
    }
  };

  // Chart action handlers
  const handleChartDownload = (chartType) => {
    enqueueSnackbar(`Downloading ${chartType} chart...`, { variant: 'info' });
    // In a real implementation, you would generate and download the chart image
  };

  const handleChartView = (chartType) => {
    enqueueSnackbar(`Opening ${chartType} details...`, { variant: 'info' });
    // In a real implementation, you would open a detailed view
  };

  const statCards = [
    {
      title: 'Total Sales',
      value: formatCurrency(stats.sales.total),
      change: stats.sales.growth,
      icon: <AttachMoney />,
      color: theme.palette.success.main,
      subtitle: 'This month',
      loading: stats.sales.loading,
      error: stats.sales.error,
    },
    {
      title: 'Total Products',
      value: stats.products.count.toLocaleString(),
      change: stats.products.growth,
      icon: <Inventory />,
      color: theme.palette.info.main,
      subtitle: 'In stock',
      loading: stats.products.loading,
      error: stats.products.error,
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(stats.expenses.total),
      change: stats.expenses.growth,
      icon: <Receipt />,
      color: theme.palette.warning.main,
      subtitle: 'This month',
      loading: stats.expenses.loading,
      error: stats.expenses.error,
    },
    {
      title: 'Net Profit',
      value: formatCurrency(stats.profit.total),
      change: stats.profit.growth,
      icon: <TrendingUp />,
      color: theme.palette.primary.main,
      subtitle: 'This month',
      loading: stats.profit.loading,
      error: stats.profit.error,
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return theme.palette.success.main;
      case 'pending': return theme.palette.warning.main;
      case 'cancelled': return theme.palette.error.main;
      default: return theme.palette.grey[500];
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <Circle sx={{ fontSize: 12, color: theme.palette.success.main }} />;
      case 'pending': return <Circle sx={{ fontSize: 12, color: theme.palette.warning.main }} />;
      case 'cancelled': return <Circle sx={{ fontSize: 12, color: theme.palette.error.main }} />;
      default: return <Circle sx={{ fontSize: 12, color: theme.palette.grey[500] }} />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              Dashboard Overview
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome back! Here's what's happening with your business today.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                borderColor: 'rgba(255, 255, 255, 0.3)',
                color: theme.palette.text.primary,
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  background: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExportReport}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
                },
              }}
            >
              Export Report
            </Button>
          </Box>
        </Box>
      </motion.div>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Sales Trend Chart */}
        <Grid item xs={12} lg={8}>
          <ChartCard
            title="Sales Trend"
            loading={chartsLoading}
            error={chartsError}
            emptyMessage="No sales data available"
            actions={
              <>
                <Tooltip title="View Details">
                  <IconButton size="small" onClick={() => handleChartView('sales trend')}>
                    <Visibility />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download">
                  <IconButton size="small" onClick={() => handleChartDownload('sales trend')}>
                    <Download />
                  </IconButton>
                </Tooltip>
                <Tooltip title="More">
                  <IconButton size="small">
                    <MoreVert />
                  </IconButton>
                </Tooltip>
              </>
            }
          >
            {salesData.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.77)" />
                  <XAxis dataKey="date" stroke="rgba(44, 43, 43, 0.26)" />
                  <YAxis stroke="rgba(0, 0, 0, 0.71)" />
                  <RechartsTooltip
                    contentStyle={{
                      background: 'rgba(83, 83, 83, 0.9)',
                      border: 'none',
                      borderRadius: 8,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#6366f1"
                    fillOpacity={1}
                    fill="url(#salesGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </Grid>

        {/* Product Distribution */}
        <Grid item xs={12} lg={4}>
          <ChartCard 
            title="Product Categories"
            loading={chartsLoading}
            error={chartsError}
            emptyMessage="No category data available"
          >
            {categoryData.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: 'none',
                      borderRadius: 8,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </Grid>
      </Grid>

      {/* Recent Activity & Quick Actions */}
      <Grid container spacing={3}>
        {/* Recent Sales */}
        <Grid item xs={12} lg={8}>
          <ChartCard 
            title="Recent Sales"
            loading={chartsLoading}
            error={chartsError}
            emptyMessage="No recent sales available"
          >
            {recentSales.length > 0 && (
              <List sx={{ p: 0 }}>
                {recentSales.map((sale, index) => (
                  <Box key={sale._id || index}>
                    <ListItem sx={{ px: 0, py: 1.5 }}>
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            background: `linear-gradient(135deg, ${theme.palette.primary.main}20, ${theme.palette.primary.main}40)`,
                            color: theme.palette.primary.main,
                          }}
                        >
                          <ShoppingCart />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={sale.customer_name || 'Cash Customer'}
                        secondary={`${formatCurrency(sale.total_amount)} • ${new Date(sale.sale_date).toLocaleDateString()}`}
                        primaryTypographyProps={{ fontWeight: 600 }}
                        secondaryTypographyProps={{ color: 'text.secondary' }}
                      />
                      <Chip
                        label="Completed"
                        size="small"
                        sx={{
                          background: `linear-gradient(135deg, ${theme.palette.success.main}20, ${theme.palette.success.main}40)`,
                          color: theme.palette.success.main,
                          fontWeight: 600,
                          textTransform: 'capitalize',
                        }}
                      />
                    </ListItem>
                    {index < recentSales.length - 1 && (
                      <Divider sx={{ opacity: 0.3 }} />
                    )}
                  </Box>
                ))}
              </List>
            )}
          </ChartCard>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} lg={4}>
          <ChartCard title="Quick Actions">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<ShoppingCart />}
                onClick={handleNewSale}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: theme.palette.text.primary,
                  py: 1.5,
                  '&:hover': {
                    borderColor: theme.palette.primary.main,
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                New Sale
              </Button>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Inventory />}
                onClick={handleAddProduct}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: theme.palette.text.primary,
                  py: 1.5,
                  '&:hover': {
                    borderColor: theme.palette.primary.main,
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Add Product
              </Button>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Receipt />}
                onClick={handleRecordExpense}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: theme.palette.text.primary,
                  py: 1.5,
                  '&:hover': {
                    borderColor: theme.palette.primary.main,
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Record Expense
              </Button>
              <Button
                variant="contained"
                fullWidth
                startIcon={<TrendingUp />}
                onClick={handleViewReports}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  py: 1.5,
                  '&:hover': {
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
                  },
                }}
              >
                View Reports
              </Button>
            </Box>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );
}



