import React, { useMemo } from 'react';
import {
  Grid,
  // Paper, // Using Box with sx for container
  Typography,
  Box,
  useTheme,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip, // Renamed to avoid conflict
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters'; // formatDate is unused here
import { AttachMoney, Category, CalendarMonth } from '@mui/icons-material'; // Example icons

// Helper to make color transparent for gradients or highlights
function alpha(color, opacity) {
    // Basic alpha implementation for hex colors
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(color)) {
        let c = color.substring(1).split('');
        if (c.length === 3) {
            c = [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        c = '0x' + c.join('');
        // return `rgba(${[(c >> 16) & 255, (c >> 8) & 255, c & 255].join(',')},${opacity})`;
        // For hex output with alpha:
        const alphaHex = Math.round(opacity * 255).toString(16).padStart(2, '0');
        return `${color}${alphaHex}`;
    }
    // Fallback for other color formats (e.g., rgb, rgba) - this is simplistic
    if (color.startsWith('rgb(')) {
        return color.replace('rgb(', 'rgba(').replace(')', `, ${opacity})`);
    }
    if (color.startsWith('rgba(')) { // if already rgba, update opacity
        const parts = color.split(',');
        parts[3] = ` ${opacity})`;
        return parts.join(',');
    }
    return color; // return original if format not recognized
}

// Consistent Neomorphic values
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2';
const secondaryAccent = '#667eea';

// Define a broader palette for charts if needed, or use theme colors
const CHART_COLORS = [
  '#764ba2', '#667eea', '#00C49F', '#FFBB28', '#FF8042', 
  '#8884d8', '#82ca9d', '#ffc658', '#a4de6c', '#d0ed57',
  '#EF9A9A', '#F48FB1', '#CE93D8', '#B39DDB', '#9FA8DA',
  '#81D4FA', '#80CBC4', '#A5D6A7', '#E6EE9C', '#FFF59D',
];


const neumorphicStyles = (theme) => ({
  statCard: {
    p: theme.spacing(2.5),
    borderRadius: '15px',
    background: theme.palette.mode === 'dark' 
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
    boxShadow: theme.palette.mode === 'dark'
      ? `6px 6px 12px rgba(0, 0, 0, 0.4), -6px -6px 12px rgba(45, 55, 72, 0.1)`
      : `6px 6px 12px ${shadowColorDark}, -6px -6px 12px ${shadowColorLight}`,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  chartContainer: {
    width: '100%', 
    height: 300, // Standard height for charts
    mt: 1, // Margin top for chart
  },
  titleIcon: {
    marginRight: theme.spacing(1),
    color: primaryAccent,
    fontSize: '1.5rem', // Adjust icon size in title
  },
  tooltipStyle: { // Style for RechartsTooltip content
    background: `${alpha(baseBg, 0.9)} !important`,
    border: `1px solid ${shadowColorDark}55 !important`,
    borderRadius: '8px !important',
    boxShadow: `3px 3px 8px ${shadowColorDark}AA !important`,
    padding: `${theme.spacing(1, 1.5)} !important`,
    color: `${theme.palette.text.primary} !important`,
  },
  totalExpenseCard: { // Specific style for the total expense display
    p: theme.spacing(3),
    textAlign: 'center',
    borderRadius: '15px',
    background: theme.palette.mode === 'dark'
      ? `linear-gradient(135deg, ${primaryAccent}BF, ${secondaryAccent}BF)`
      : `linear-gradient(135deg, ${primaryAccent}BF, ${secondaryAccent}BF)`,
    color: '#fff',
    boxShadow: theme.palette.mode === 'dark'
      ? `6px 6px 12px rgba(0,0,0,0.4), -4px -4px 10px rgba(45, 55, 72, 0.1)`
      : `6px 6px 12px rgba(0,0,0,0.2), -4px -4px 10px rgba(255,255,255,0.1)`,
    backdropFilter: 'blur(5px)',
  }
});

const CustomTooltip = ({ active, payload, label }) => {
  const theme = useTheme();
  const styles = neumorphicStyles(theme);

  if (active && payload && payload.length) {
    // For Bar chart (monthly expenses)
    if (payload[0].payload.amount !== undefined) {
      const value = parseFloat(payload[0].value) || 0;
      return (
        <Box sx={styles.tooltipStyle}>
          <Typography variant="caption" display="block" sx={{fontWeight:'bold'}}>{`Month: ${label}`}</Typography>
          <Typography variant="body2">{`Expenses: ${formatCurrency(value)}`}</Typography>
        </Box>
      );
    }
    // For Pie chart (category expenses)
    if (payload[0].payload.value !== undefined) {
      const value = parseFloat(payload[0].value) || 0;
      const percent = parseFloat(payload[0].percent) || 0;
      return (
        <Box sx={styles.tooltipStyle}>
          <Typography variant="caption" display="block" sx={{fontWeight:'bold'}}>{`${payload[0].name}`}</Typography>
          <Typography variant="body2">{`Amount: ${formatCurrency(value)} (${(percent * 100).toFixed(1)}%)`}</Typography>
        </Box>
      );
    }
  }
  return null;
};


export default function ExpenseStats({ expenses }) {
  const theme = useTheme();
  const styles = neumorphicStyles(theme);

  console.log('ExpenseStats received expenses:', expenses);

  const stats = useMemo(() => {
    console.log('Calculating stats for expenses:', expenses);
    
    if (!expenses || expenses.length === 0) {
      console.log('No expenses found, returning empty stats');
      return { total: 0, categoryData: [], monthlyData: [] };
    }

    const total = expenses.reduce((sum, exp) => {
      const amount = parseFloat(exp.amount) || 0;
      return sum + amount;
    }, 0);
    
    console.log('Total calculated:', total);
    
    const byCategory = expenses.reduce((acc, exp) => {
      const amount = parseFloat(exp.amount) || 0;
      const category = exp.category || 'Uncategorized';
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {});

    const byMonth = expenses.reduce((acc, exp) => {
      const amount = parseFloat(exp.amount) || 0;
      const date = new Date(exp.expense_date);
      if (isNaN(date.getTime())) return acc; // Skip invalid dates
      
      // Format: YYYY-MM (e.g., 2023-08) for sorting and display
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[monthKey] = (acc[monthKey] || 0) + amount;
      return acc;
    }, {});

    const categoryData = Object.entries(byCategory)
      .map(([name, value]) => ({ name, value: parseFloat(value) || 0 }))
      .sort((a,b) => b.value - a.value); // Sort categories by value desc

    const monthlyData = Object.entries(byMonth)
      .sort((a, b) => a[0].localeCompare(b[0])) // Sort by monthKey (YYYY-MM)
      .map(([date, amount]) => ({
        date, // Keep YYYY-MM
        shortDate: `${date.split('-')[1]}/${date.split('-')[0].slice(2)}`, // MM/YY for XAxis ticks
        amount: parseFloat(amount) || 0,
      }))
      .slice(-12); // Last 12 months

    console.log('Calculated stats:', { total, categoryData, monthlyData });
    return { total, categoryData, monthlyData };
  }, [expenses]);

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.55; // Position label inside slice
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent * 100 < 5) return null; // Don't render label for very small slices

    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="11px" fontWeight="bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };


  return (
    <Grid container spacing={2.5}> {/* Increased spacing */}
      <Grid item xs={12}>
        <Box sx={styles.totalExpenseCard}>
          <Typography variant="h6" gutterBottom sx={{opacity: 0.9}}>
            Total Expenses Incurred
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
            {formatCurrency(stats.total)}
          </Typography>
        </Box>
      </Grid>

      <Grid item xs={12} md={6}>
        <Box sx={styles.statCard}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: theme.palette.text.secondary, display:'flex', alignItems:'center' }}>
            <Category sx={styles.titleIcon}/> Expenses by Category
          </Typography>
          {stats.categoryData.length > 0 ? (
            <Box sx={styles.chartContainer}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={stats.categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100} // Adjusted radius
                    labelLine={false}
                    label={renderCustomizedLabel}
                  >
                    {stats.categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} 
                            style={{ stroke: baseBg, strokeWidth: 2, filter: `drop-shadow(0 0 3px ${CHART_COLORS[index % CHART_COLORS.length]}99)`}} // subtle glow
                      />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                  <Legend iconSize={10} wrapperStyle={{fontSize: '12px', paddingTop: '10px'}}/>
                </PieChart>
              </ResponsiveContainer>
            </Box>
          ) : (
            <Typography sx={{textAlign:'center', color: theme.palette.text.disabled, mt:5}}>No category data available.</Typography>
          )}
        </Box>
      </Grid>

      <Grid item xs={12} md={6}>
        <Box sx={styles.statCard}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: theme.palette.text.secondary, display:'flex', alignItems:'center' }}>
            <CalendarMonth sx={styles.titleIcon}/> Monthly Expense Trend (Last 12M)
          </Typography>
           {stats.monthlyData.length > 0 ? (
            <Box sx={styles.chartContainer}>
              <ResponsiveContainer>
                <BarChart data={stats.monthlyData} margin={{ top: 5, right: 0, left: -25, bottom: 5 }}> {/* Adjust margins */}
                  <XAxis 
                    dataKey="shortDate" // Use MM/YY for display
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={{ stroke: `${shadowColorDark}55` }}
                    tickLine={{ stroke: `${shadowColorDark}55` }}
                  />
                  <YAxis
                    tickFormatter={(value) => `₵${(value / 1000).toFixed(1)}k`} // Format as ₵Xk
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={{ stroke: `${shadowColorDark}55` }}
                    tickLine={{ stroke: `${shadowColorDark}55` }}
                    width={80} // Give YAxis more space for labels
                  />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: `${primaryAccent}22` }}/>
                  <Bar dataKey="amount" radius={[5, 5, 0, 0]} barSize={20}>
                    {stats.monthlyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          ) : (
             <Typography sx={{textAlign:'center', color: theme.palette.text.disabled, mt:5}}>No monthly data available.</Typography>
          )}
        </Box>
      </Grid>
    </Grid>
  );
}
