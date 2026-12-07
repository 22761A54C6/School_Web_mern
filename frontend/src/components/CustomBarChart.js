import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from "recharts";
import styled from "styled-components";

const CustomTooltip = styled.div`
  background: #FFFFFF;
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
  border: 2px solid #E2E8F0;
  min-width: 190px;
`;

const TooltipText = styled.p`
  margin: 4px 0;
  font-weight: 600;
  color: #64748B;
  font-size: 14px;
`;

const TooltipMain = styled.h3`
  margin: 0 0 6px 0;
  font-weight: 700;
  color: #0F172A;
  font-size: 16px;
  text-transform: capitalize;
`;

const TooltipValue = styled.div`
  margin: 6px 0 2px 0;
  font-weight: 800;
  color: #0EA5E9;
  font-size: 18px;
`;

const ChartContainer = styled.div`
  background: #FFFFFF;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 6px 0 #E2E8F0, 0 12px 24px rgba(15, 23, 42, 0.05);
  border: 2px solid #E2E8F0;
  margin: 16px 0;
`;

const ChartTitle = styled.h2`
  color: #0F172A;
  font-weight: 700;
  font-size: 1.3rem;
  margin-bottom: 16px;
  text-align: center;
`;

const CustomTooltipContent = ({ active, payload, dataKey }) => {
    if (active && payload && payload.length) {
        const { subject, attendancePercentage, totalClasses, attendedClasses, marksObtained, subName } = payload[0].payload;

        return (
            <CustomTooltip>
                {dataKey === "attendancePercentage" ? (
                    <>
                        <TooltipMain>{subject}</TooltipMain>
                        <TooltipValue>{attendancePercentage}%</TooltipValue>
                        <TooltipText>Attended: {attendedClasses} of {totalClasses} classes</TooltipText>
                    </>
                ) : (
                    <>
                        <TooltipMain>{subName.subName}</TooltipMain>
                        <TooltipValue>{marksObtained} marks</TooltipValue>
                        <TooltipText>Subject Performance</TooltipText>
                    </>
                )}
            </CustomTooltip>
        );
    }

    return null;
};

const CustomBarChart = ({ chartData, dataKey, title = "Chart Data" }) => {
    const subjects = chartData.map((data) => data.subject);
    const distinctColors = generateDistinctColors(subjects.length);

    return (
        <ChartContainer>
            <ChartTitle>{title}</ChartTitle>
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <XAxis 
                        dataKey={dataKey === "marksObtained" ? "subName.subName" : "subject"} 
                        tick={{ fontSize: 12, fill: '#6c757d' }}
                        axisLine={{ stroke: '#e9ecef' }}
                        tickLine={{ stroke: '#e9ecef' }}
                    />
                    <YAxis 
                        domain={[0, 100]} 
                        tick={{ fontSize: 12, fill: '#6c757d' }}
                        axisLine={{ stroke: '#e9ecef' }}
                        tickLine={{ stroke: '#e9ecef' }}
                    />
                    <Tooltip 
                        content={<CustomTooltipContent dataKey={dataKey} />}
                        cursor={{ fill: 'rgba(127, 86, 218, 0.1)' }}
                    />
                    <Bar 
                        dataKey={dataKey}
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                    >
                        {chartData.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={distinctColors[index]}
                                stroke="rgba(255, 255, 255, 0.8)"
                                strokeWidth={1}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
    );
};

// Helper function to generate distinct colors
const generateDistinctColors = (count) => {
    const colors = [
        '#0EA5E9', '#10B981', '#F59E0B', '#FF6B6B', '#4F46E5',
        '#EC4899', '#14B8A6', '#8B5CF6', '#0284C7', '#059669'
    ];
    
    return colors.slice(0, count);
};

export default CustomBarChart;
