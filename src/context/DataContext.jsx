import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

const INITIAL_DATA = {
    expenses: [],
    incomes: [],
    categories: [],        // [{ id, name, type, subcategories: [{id, name}] }]
    projects: [],
    people: []
};

// ─── Normalizers: map DB rows → UI shape ────────────────────────────────────

function normalizeCategory(row) {
    const id = row.CategoryID !== undefined ? Number(row.CategoryID) : (row.id !== undefined ? Number(row.id) : null);
    const isExpense = row.IsExpense == 1 || row.IsExpense === true || row.type === 'expense';
    const isIncome = row.IsIncome == 1 || row.IsIncome === true || row.type === 'income';
    
    return {
        ...row,
        id,
        name: row.CategoryName ?? row.name ?? '',
        type: isExpense ? 'expense' : (isIncome ? 'income' : 'expense'),
        isExpense,
        isIncome,
        subcategories: []
    };
}

function normalizeSubCategory(row) {
    return {
        ...row,
        id: row.SubCategoryID !== undefined ? Number(row.SubCategoryID) : (row.id !== undefined ? Number(row.id) : null),
        name: row.SubCategoryName ?? row.name ?? '',
        categoryId: row.CategoryID !== undefined ? Number(row.CategoryID) : (row.categoryId !== undefined ? Number(row.categoryId) : null),
        isExpense: row.IsExpense == 1 || row.IsExpense === true,
        isIncome: row.IsIncome == 1 || row.IsIncome === true,
    };
}

function normalizeProject(row) {
    return {
        ...row,
        id: row.ProjectID !== undefined ? Number(row.ProjectID) : (row.id !== undefined ? Number(row.id) : null),
        name: row.ProjectName ?? row.name ?? '',
        status: (row.IsActive == 1 || row.IsActive === true) ? 'Active' : 'Inactive',
        startDate: row.ProjectStartDate ? String(row.ProjectStartDate).split('T')[0] : (row.startDate ?? ''),
        endDate: row.ProjectEndDate ? String(row.ProjectEndDate).split('T')[0] : (row.endDate ?? ''),
        detail: row.ProjectDetail ?? row.Description ?? '',
    };
}

function normalizePerson(row) {
    if (!row) return null;
    const pId = row.PeopleID !== undefined ? Number(row.PeopleID) : (row.id !== undefined ? Number(row.id) : null);
    const uId = row.UserID !== undefined ? Number(row.UserID) : null;
    return {
        ...row,
        id: pId,
        UserID: uId,
        PeopleID: pId,
        name: row.PeopleName ?? row.UserName ?? row.name ?? '',
        email: row.EmailAddress ?? row.Email ?? row.email ?? '',
        role: row.PeopleRole ?? row.Role ?? row.role ?? 'User',
        mobile: row.MobileNo ?? ''
    };
}

function normalizeExpense(row, categories, subCategories, projects) {
    const catId = row.CategoryID !== undefined ? Number(row.CategoryID) : null;
    const subId = row.SubCategoryID !== undefined ? Number(row.SubCategoryID) : null;
    const projId = row.ProjectID !== undefined ? Number(row.ProjectID) : null;

    const cat = categories.find(c => Number(c.id) === catId);
    const sub = subCategories.find(s => Number(s.id) === subId);
    const proj = projects.find(p => Number(p.id) === projId);

    return {
        ...row,
        id: row.ExpenseID !== undefined ? Number(row.ExpenseID) : (row.id !== undefined ? Number(row.id) : null),
        date: row.ExpenseDate ? String(row.ExpenseDate).split('T')[0] : (row.date ?? ''),
        category: cat ? cat.name : (row.category ?? ''),
        subcategory: sub ? sub.name : (row.subcategory ?? ''),
        project: proj ? proj.name : (row.project ?? ''),
        CategoryID: catId,
        SubCategoryID: subId,
        ProjectID: projId,
        amount: Number(row.Amount ?? row.amount ?? 0),
        remarks: row.ExpenseDetail ?? row.Description ?? row.remarks ?? '',
        userId: row.UserID !== undefined ? Number(row.UserID) : null,
    };
}

function normalizeIncome(row, categories, subCategories, projects) {
    const catId = row.CategoryID !== undefined ? Number(row.CategoryID) : null;
    const subId = row.SubCategoryID !== undefined ? Number(row.SubCategoryID) : null;
    const projId = row.ProjectID !== undefined ? Number(row.ProjectID) : null;

    const cat = categories.find(c => Number(c.id) === catId);
    const sub = subCategories.find(s => Number(s.id) === subId);
    const proj = projects.find(p => Number(p.id) === projId);

    return {
        ...row,
        id: row.IncomeID !== undefined ? Number(row.IncomeID) : (row.id !== undefined ? Number(row.id) : null),
        date: row.IncomeDate ? String(row.IncomeDate).split('T')[0] : (row.date ?? ''),
        category: cat ? cat.name : (row.category ?? ''),
        subcategory: sub ? sub.name : (row.subcategory ?? ''),
        project: proj ? proj.name : (row.project ?? ''),
        CategoryID: catId,
        SubCategoryID: subId,
        ProjectID: projId,
        amount: Number(row.Amount ?? row.amount ?? 0),
        remarks: row.IncomeDetail ?? row.Description ?? row.remarks ?? '',
        userId: row.UserID !== undefined ? Number(row.UserID) : null,
    };
}

// ────────────────────────────────────────────────────────────────────────────

export const DataProvider = ({ children }) => {
    const { user } = useAuth();
    const [data, setData] = useState(INITIAL_DATA);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // ── Toast state ────────────────────────────────────────────────────────
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

    const getHeaders = useCallback(() => {
        const stored = localStorage.getItem('user');
        if (stored) {
            const u = JSON.parse(stored);
            if (u?.token) {
                return {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${u.token}`
                };
            }
        }
        return { 'Content-Type': 'application/json' };
    }, []);

    const getEndpoint = (key) => {
        const map = {
            expenses: '/expenses',
            incomes: '/income',
            categories: '/categories',
            subcategories: '/subcategories',
            projects: '/projects',
            people: '/people'
        };
        return map[key] || `/${key}`;
    };

    const fetchAllData = useCallback(async () => {
        const headers = getHeaders();
        if (!headers.Authorization) return;

        setLoading(true);
        setError(null);

        try {
            const [expRes, incRes, catRes, subCatRes, projRes, pplRes] = await Promise.all([
                fetch(`${API}/expenses`, { headers }).then(r => r.json()),
                fetch(`${API}/income`, { headers }).then(r => r.json()),
                fetch(`${API}/categories`, { headers }).then(r => r.json()),
                fetch(`${API}/subcategories`, { headers }).then(r => r.json()),
                fetch(`${API}/projects`, { headers }).then(r => r.json()),
                fetch(`${API}/people`, { headers }).then(r => r.json())
            ]);

            const normCats = (catRes.data || []).map(normalizeCategory);
            const normSubCats = (subCatRes.data || []).map(normalizeSubCategory);
            const normProjects = (projRes.data || []).map(normalizeProject);
            const normPeople = (pplRes.data || []).map(normalizePerson);
            const normExpenses = (expRes.data || []).map(r => normalizeExpense(r, normCats, normSubCats, normProjects));
            const normIncomes = (incRes.data || []).map(r => normalizeIncome(r, normCats, normSubCats, normProjects));

            // Attach subcategories to each category
            // Use separate lists so income/expense forms can filter correctly
            const catsWithSubs = normCats.map(cat => ({
                ...cat,
                subcategories: normSubCats
                    .filter(s => s.categoryId === cat.id)
                    .map(s => ({ id: s.id, name: s.name, isExpense: s.isExpense, isIncome: s.isIncome })),
                // Convenience: pre-filtered lists for each context
                incomeSubcategories: normSubCats
                    .filter(s => s.categoryId === cat.id && s.isIncome)
                    .map(s => ({ id: s.id, name: s.name })),
                expenseSubcategories: normSubCats
                    .filter(s => s.categoryId === cat.id && s.isExpense)
                    .map(s => ({ id: s.id, name: s.name }))
            }));

            setData({
                expenses: normExpenses,
                incomes: normIncomes,
                categories: catsWithSubs,
                projects: normProjects,
                people: normPeople
            });
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data from server. Please check your connection.');
        } finally {
            setLoading(false);
        }
    }, [getHeaders]);

    useEffect(() => {
        fetchAllData();
    }, [user]);

    const addItem = async (key, item) => {
        try {
            const response = await fetch(`${API}${getEndpoint(key)}`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(item)
            });
            const result = await response.json();
            if (!result.error) {
                addToast(`${key.slice(0, 1).toUpperCase() + key.slice(1, -1)} added successfully!`, 'success');
                await fetchAllData();
            } else {
                console.error('Error adding item:', result.message);
                addToast(result.message || 'Failed to add record.', 'error');
            }
        } catch (err) {
            console.error('Network error adding item:', err);
            addToast('Network error — could not save record.', 'error');
        }
    };

    const updateItem = async (key, id, updatedItem) => {
        try {
            const response = await fetch(`${API}${getEndpoint(key)}/${id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(updatedItem)
            });
            const result = await response.json();
            if (!result.error) {
                addToast(`Record updated successfully!`, 'success');
                await fetchAllData();
            } else {
                console.error('Error updating item:', result.message);
                addToast(result.message || 'Failed to update record.', 'error');
            }
        } catch (err) {
            console.error('Network error updating item:', err);
            addToast('Network error — could not update record.', 'error');
        }
    };

    const deleteItem = async (key, id) => {
        try {
            const response = await fetch(`${API}${getEndpoint(key)}/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            const result = await response.json();
            if (!result.error) {
                addToast('Record deleted.', 'warning');
                await fetchAllData();
            } else {
                console.error('Error deleting item:', result.message);
                addToast(result.message || 'Could not delete record.', 'error');
            }
        } catch (err) {
            console.error('Network error deleting item:', err);
            addToast('Network error — could not delete record.', 'error');
        }
    };

    return (
        <DataContext.Provider value={{
            data,
            loading,
            error,
            addItem,
            updateItem,
            deleteItem,
            refreshData: fetchAllData,
            toasts,
            addToast,
            dismissToast
        }}>
            {children}
        </DataContext.Provider>
    );
};

DataProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export const useData = () => useContext(DataContext);
