import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  useTheme,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Download,
  Visibility,
  FilterList,
  Error as ErrorIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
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

export default function Reports() {
  const theme = useTheme();
  const { enqueueSnackbar } = useToast();
  const { format: formatCurrency } = useCurrency();
  const [timeRange, setTimeRange] = useState('month');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    revenue: { total: 0, growth: 0, loading: true, error: null },
    sales: { total: 0, growth: 0, loading: true, error: null },
    expenses: { total: 0, growth: 0, loading: true, error: null },
    profit: { total: 0, growth: 0, loading: true, error: null },
  });
  const [salesData, setSalesData] = useState([]);
  const [productData, setProductData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [chartsError, setChartsError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch sales stats
      try {
        const salesResponse = await axiosInstance.get(`/sales/stats/sales?period=${timeRange}`);
        setStats(prev => ({
          ...prev,
          revenue: {
            total: salesResponse.data.total || 0,
            growth: salesResponse.data.growth || 0,
            loading: false,
            error: null
          },
          sales: {
            total: salesResponse.data.count || 0,
            growth: salesResponse.data.growth || 0,
            loading: false,
            error: null
          }
        }));
      } catch (error) {
        setStats(prev => ({
          ...prev,
          revenue: {
            total: 0,
            growth: 0,
            loading: false,
            error: error.response?.data?.error || 'Failed to load sales data'
          },
          sales: {
            total: 0,
            growth: 0,
            loading: false,
            error: error.response?.data?.error || 'Failed to load sales data'
          }
        }));
      }

      // Fetch expenses stats
      try {
        const expensesResponse = await axiosInstance.get(`/expenses/stats/expenses?period=${timeRange}`);
        setStats(prev => ({
          ...prev,
          expenses: {
            total: expensesResponse.data.total || 0,
            growth: expensesResponse.data.growth || 0,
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

      // Calculate profit
      const revenueTotal = stats.revenue.total;
      const expensesTotal = stats.expenses.total;
      const profitTotal = revenueTotal - expensesTotal;
      const profitGrowth = revenueTotal > 0 ? ((profitTotal - (revenueTotal - expensesTotal)) / (revenueTotal - expensesTotal)) * 100 : 0;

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
      setError('Failed to load report data');
      enqueueSnackbar('Failed to load report data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchChartsData = async () => {
    try {
      setChartsLoading(true);
      setChartsError(null);

      console.log('Fetching reports charts data for timeRange:', timeRange);

      // Calculate date range based on timeRange
      const now = new Date();
      let startDate, endDate;
      
      switch (timeRange) {
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          endDate = now;
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = now;
          break;
        case 'quarter':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          endDate = now;
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          endDate = now;
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          endDate = now;
      }

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      console.log('Date range:', { startDateStr, endDateStr });

      // Fetch sales analytics
      const salesAnalyticsResponse = await axiosInstance.get(`/sales/analytics/sales?startDate=${startDateStr}&endDate=${endDateStr}`);
      console.log('Sales analytics response:', salesAnalyticsResponse.data);
      
      // Fetch expenses analytics
      const expensesAnalyticsResponse = await axiosInstance.get(`/expenses/analytics/expenses?startDate=${startDateStr}&endDate=${endDateStr}`);
      console.log('Expenses analytics response:', expensesAnalyticsResponse.data);
      
      // Create a map of expenses by date for easy lookup
      const expensesByDate = {};
      if (expensesAnalyticsResponse.data.dailyExpenses) {
        expensesAnalyticsResponse.data.dailyExpenses.forEach(item => {
          const dateKey = new Date(item.date).toLocaleDateString('en-US', { month: 'short' });
          expensesByDate[dateKey] = (expensesByDate[dateKey] || 0) + item.total;
        });
      }
      
      console.log('Expenses by date map:', expensesByDate);
      
      // Transform daily sales data for charts and merge with expenses
      const transformedSalesData = salesAnalyticsResponse.data.dailySales?.map(item => {
        const dateKey = new Date(item.date).toLocaleDateString('en-US', { month: 'short' });
        const expenses = expensesByDate[dateKey] || 0;
        const profit = item.total - expenses;
        
        return {
          month: dateKey,
          sales: item.total,
          expenses: expenses,
          profit: profit
        };
      }) || [];

      console.log('Transformed sales data:', transformedSalesData);

      // Transform top products data
      const transformedProductData = salesAnalyticsResponse.data.topProducts?.map(item => ({
        name: item.name,
        sales: item.totalQuantity,
        revenue: item.totalRevenue
      })) || [];

      console.log('Transformed product data:', transformedProductData);

      // Transform category data for pie chart
      const transformedCategoryData = salesAnalyticsResponse.data.salesByCategory?.map(item => ({
        name: item._id,
        value: item.totalRevenue,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      })) || [];

      console.log('Transformed category data:', transformedCategoryData);

      setSalesData(transformedSalesData);
      setProductData(transformedProductData);
      setCategoryData(transformedCategoryData);

    } catch (error) {
      console.error('Error fetching reports charts data:', error);
      setChartsError(error.response?.data?.error || 'Failed to load chart data');
      enqueueSnackbar('Failed to load chart data', { variant: 'error' });
    } finally {
      setChartsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchChartsData();
  }, [timeRange]);

  const handleExport = async () => {
    try {
      enqueueSnackbar('Generating detailed report...', { variant: 'info' });

      // Create a comprehensive CSV export with all report data
      const csvData = [
        ['Report Type', 'Period', timeRange],
        ['Generated On', new Date().toLocaleDateString()],
        [''],
        ['Summary Metrics'],
        ['Metric', 'Value', 'Growth'],
        ['Total Revenue', formatCurrency(stats.revenue.total), `${stats.revenue.growth}%`],
        ['Total Sales Count', stats.sales.total, `${stats.sales.growth}%`],
        ['Total Expenses', formatCurrency(stats.expenses.total), `${stats.expenses.growth}%`],
        ['Net Profit', formatCurrency(stats.profit.total), `${stats.profit.growth}%`],
        [''],
        ['Daily Sales Data'],
        ['Date', 'Sales Amount', 'Transaction Count'],
        ...salesData.map(item => [item.date, item.sales, item.count]),
        [''],
        ['Expense Categories'],
        ['Category', 'Amount', 'Percentage'],
        ...expensesData.map(item => [item.name, item.value, `${((item.value / stats.expenses.total) * 100).toFixed(1)}%`]),
      ];

      // Convert to CSV string
      const csvContent = csvData.map(row => row.join(',')).join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `detailed-report-${timeRange}-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      enqueueSnackbar('Detailed report exported successfully!', { variant: 'success' });
    } catch (error) {
      console.error('Export error:', error);
      enqueueSnackbar('Failed to export report', { variant: 'error' });
    }
  };

  const ReportCard = ({ title, children, actions, loading, error, emptyMessage }) => {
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

  const StatCard = ({ title, value, change, icon, color, subtitle, loading, error }) => {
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
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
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
            </Box>
            
            {change !== undefined && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {change > 0 ? (
                  <TrendingUp sx={{ color: theme.palette.success.main, fontSize: 16 }} />
                ) : (
                  <TrendingDown sx={{ color: theme.palette.error.main, fontSize: 16 }} />
                )}
                <Typography
                  variant="body2"
                  sx={{
                    color: change > 0 ? theme.palette.success.main : theme.palette.error.main,
                    fontWeight: 600,
                  }}
                >
                  {Math.abs(change)}% from last {timeRange}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.revenue.total),
      change: stats.revenue.growth,
      color: theme.palette.success.main,
      subtitle: `This ${timeRange}`,
      loading: stats.revenue.loading,
      error: stats.revenue.error,
    },
    {
      title: 'Total Sales',
      value: stats.sales.total.toLocaleString(),
      change: stats.sales.growth,
      color: theme.palette.info.main,
      subtitle: `This ${timeRange}`,
      loading: stats.sales.loading,
      error: stats.sales.error,
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(stats.expenses.total),
      change: stats.expenses.growth,
      color: theme.palette.warning.main,
      subtitle: `This ${timeRange}`,
      loading: stats.expenses.loading,
      error: stats.expenses.error,
    },
    {
      title: 'Net Profit',
      value: formatCurrency(stats.profit.total),
      change: stats.profit.growth,
      color: theme.palette.primary.main,
      subtitle: `This ${timeRange}`,
      loading: stats.profit.loading,
      error: stats.profit.error,
    },
  ];

  return (
    <Box>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ 
              fontWeight: 700, 
              mb: 1,
              color: theme.palette.text.primary 
            }}>
              Analytics & Reports
            </Typography>
            <Typography variant="body1" sx={{ 
              color: theme.palette.text.secondary 
            }}>
              Comprehensive insights into your business performance
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel sx={{ color: theme.palette.text.secondary }}>
                Time Range
              </InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value)}
                sx={{
                  background: theme.palette.mode === 'dark' 
                    ? 'rgba(45, 55, 72, 0.8)' 
                    : 'rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(10px)',
                  color: theme.palette.text.primary,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.mode === 'dark' 
                      ? 'rgba(255, 255, 255, 0.2)' 
                      : 'rgba(255, 255, 255, 0.18)',
                  },
                }}
              >
                <MenuItem value="week">This Week</MenuItem>
                <MenuItem value="month">This Month</MenuItem>
                <MenuItem value="quarter">This Quarter</MenuItem>
                <MenuItem value="year">This Year</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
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

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Sales Trend */}
        <Grid item xs={12} lg={8}>
          <ReportCard
            title="Sales Trend"
            loading={chartsLoading}
            error={chartsError}
            emptyMessage="No sales data available for the selected period"
            actions={
              <>
                <Tooltip title="View Details">
                  <IconButton size="small">
                    <Visibility />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download">
                  <IconButton size="small">
                    <Download />
                  </IconButton>
                </Tooltip>
              </>
            }
          >
            {salesData.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <RechartsTooltip
                    contentStyle={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: 'none',
                      borderRadius: 8,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                    formatter={(value, name) => [
                      name === 'sales' || name === 'expenses' ? formatCurrency(value) : value,
                      name === 'sales' ? 'Sales' : name === 'expenses' ? 'Expenses' : name
                    ]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </ReportCard>
        </Grid>

        {/* Product Categories */}
        <Grid item xs={12} lg={4}>
          <ReportCard 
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
                    formatter={(value, name) => [formatCurrency(value), name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ReportCard>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12}>
          <ReportCard
            title="Top Performing Products"
            loading={chartsLoading}
            error={chartsError}
            emptyMessage="No product data available"
            actions={
              <>
                <Tooltip title="Filter">
                  <IconButton size="small">
                    <FilterList />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download">
                  <IconButton size="small">
                    <Download />
                  </IconButton>
                </Tooltip>
              </>
            }
          >
            {productData.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={productData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <RechartsTooltip
                    contentStyle={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: 'none',
                      borderRadius: 8,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="sales" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ReportCard>
        </Grid>
      </Grid>
    </Box>
  );
} 

