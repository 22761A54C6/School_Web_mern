import React, { useState } from 'react'
import { StyledTableCell, StyledTableRow } from './styles';
import { Table, TableBody, TableContainer, TableHead, TablePagination, Paper } from '@mui/material';
import styled from 'styled-components';

const TableTemplate = ({ buttonHaver: ButtonHaver, columns, rows, title = "Data Table" }) => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    
    return (
        <TableWrapper>
            <TableHeader>
                <TableTitle>{title}</TableTitle>
                <TableSubtitle>Showing {rows.length} records</TableSubtitle>
            </TableHeader>
            
            <StyledTableContainer component={Paper} elevation={3}>
                <Table stickyHeader aria-label="sticky table">
                    <TableHead>
                        <StyledTableRow>
                            {columns.map((column) => (
                                <StyledTableCell
                                    key={column.id}
                                    align={column.align}
                                    style={{ minWidth: column.minWidth }}
                                >
                                    {column.label}
                                </StyledTableCell>
                            ))}
                            <StyledTableCell align="center">
                                Actions
                            </StyledTableCell>
                        </StyledTableRow>
                    </TableHead>
                    <TableBody>
                        {rows.length === 0 ? (
                            <StyledTableRow>
                                <StyledTableCell colSpan={columns.length + 1} align="center">
                                    <EmptyState>
                                        <EmptyIcon>📋</EmptyIcon>
                                        <EmptyText>No data available</EmptyText>
                                        <EmptySubtext>There are no records to display at the moment.</EmptySubtext>
                                    </EmptyState>
                                </StyledTableCell>
                            </StyledTableRow>
                        ) : (
                            rows
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((row) => {
                                    return (
                                        <StyledTableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                                            {columns.map((column) => {
                                                const value = row[column.id];
                                                return (
                                                    <StyledTableCell key={column.id} align={column.align}>
                                                        {
                                                            column.format && typeof value === 'number'
                                                                ? column.format(value)
                                                                : value
                                                        }
                                                    </StyledTableCell>
                                                );
                                            })}
                                            <StyledTableCell align="center">
                                                <ButtonHaver row={row} />
                                            </StyledTableCell>
                                        </StyledTableRow>
                                    );
                                })
                        )}
                    </TableBody>
                </Table>
            </StyledTableContainer>
            
            {rows.length > 0 && (
                <StyledTablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={rows.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(event, newPage) => setPage(newPage)}
                    onRowsPerPageChange={(event) => {
                        setRowsPerPage(parseInt(event.target.value, 10));
                        setPage(0);
                    }}
                    labelRowsPerPage="Rows per page:"
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                />
            )}
        </TableWrapper>
    )
}

export default TableTemplate

const TableWrapper = styled.div`
  background: #FFFFFF;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 6px 0 #E2E8F0, 0 12px 24px rgba(15, 23, 42, 0.05);
  border: 2px solid #E2E8F0;
`;

const TableHeader = styled.div`
  padding: 20px 24px 14px 24px;
  border-bottom: 2px solid #F1F5F9;
`;

const TableTitle = styled.h2`
  font-size: 1.35rem;
  font-weight: 700;
  color: #0F172A;
  margin: 0 0 4px 0;
`;

const TableSubtitle = styled.p`
  font-size: 14px;
  color: #64748B;
  margin: 0;
  font-weight: 400;
`;

const StyledTableContainer = styled(TableContainer)`
  && {
    max-height: 600px;
    overflow-y: auto;
    
    &::-webkit-scrollbar {
      width: 8px;
    }
    
    &::-webkit-scrollbar-track {
      background: rgba(14, 165, 233, 0.05);
      border-radius: 4px;
    }
    
    &::-webkit-scrollbar-thumb {
      background: rgba(14, 165, 233, 0.3);
      border-radius: 4px;
      
      &:hover {
        background: rgba(14, 165, 233, 0.5);
      }
    }
  }
`;

const StyledTablePagination = styled(TablePagination)`
  && {
    background: rgba(255, 255, 255, 0.8);
    border-top: 1px solid rgba(14, 165, 233, 0.1);
    padding: 16px 24px;
    
    .MuiTablePagination-selectLabel,
    .MuiTablePagination-displayedRows {
      color: #6c757d;
      font-weight: 500;
    }
    
    .MuiTablePagination-select {
      color: #0F172A;
      font-weight: 600;
    }
    
    .MuiIconButton-root {
      color: #0EA5E9;
      
      &:hover {
        background-color: rgba(14, 165, 233, 0.1);
      }
      
      &.Mui-disabled {
        color: #adb5bd;
      }
    }
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.6;
`;

const EmptyText = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #0F172A;
  margin: 0 0 8px 0;
`;

const EmptySubtext = styled.p`
  font-size: 14px;
  color: #6c757d;
  margin: 0;
  max-width: 300px;
  line-height: 1.5;
`;