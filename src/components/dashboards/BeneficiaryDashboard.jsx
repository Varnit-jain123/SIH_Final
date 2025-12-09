import React, { useState } from 'react';
import {
  CheckCircle,
  X,
  ArrowLeft,
  Loader2,
  CreditCard,
  Clock3,
  TrendingUp,
} from 'lucide-react';
import Navbar from '../Navbar';
import { useLanguage } from '../../context/LanguageContext';
import { translations } from '../../utils/translations';

const BeneficiaryDashboard = ({ loggedInUser, onLogout }) => {
  const { language } = useLanguage();
  const t = translations[language];
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    loanAmount: '',
    tenure: '',
    purpose: '',
  });

  // Hardcoded data (you can later connect this to API / Supabase)
  const creditScore = 542;
  const loans = [
    {
      id: 1,
      loanAmount: 50000,
      tenure: '24 months',
      nextInstallment: '2025-01-15',
      status: 'Active',
      interestRate: '12%',
      channelPartner: 'ABC Finance Ltd.',
      purpose: 'Home Renovation',
    },
    {
      id: 2,
      loanAmount: 15000,
      tenure: '12 months',
      nextInstallment: 'N/A',
      status: 'Closed',
      interestRate: '10%',
      channelPartner: 'XYZ Credit Co.',
      purpose: 'Education',
    },
    {
      id: 3,
      loanAmount: 30000,
      tenure: '18 months',
      nextInstallment: '2025-01-20',
      status: 'Active',
      interestRate: '11.5%',
      channelPartner: 'ABC Finance Ltd.',
      purpose: 'Medical Emergency',
    },
  ];

  const activeLoans = loans.filter((l) => l.status === 'Active');
  const totalExposure = loans
    .filter((l) => l.status === 'Active')
    .reduce((sum, l) => sum + l.loanAmount, 0);

  const handleRowClick = (loan) => {
    setSelectedLoan(loan);
  };

  const handleBack = () => {
    setSelectedLoan(null);
  };

  const handleApplyLoan = () => {
    setShowApplicationModal(true);
    setApplicationStatus(null);
    setFormData({ loanAmount: '', tenure: '', purpose: '' });
  };

  const handleCloseModal = () => {
    setShowApplicationModal(false);
    setApplicationStatus(null);
    setIsLoading(false);
    setFormData({ loanAmount: '', tenure: '', purpose: '' });
  };

  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.loanAmount || !formData.tenure || !formData.purpose) {
      alert(t.beneficiaryDashboard.submitAgreement);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const loanAmount = parseFloat(formData.loanAmount);

      if (loanAmount < 20000 && creditScore > 70) {
        setApplicationStatus('approved');
      } else {
        setApplicationStatus('pending');
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Navbar loggedInUser={loggedInUser} onLogout={onLogout} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top header */}
        {!selectedLoan && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-blue-400">
                {t.beneficiaryDashboard.brand}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
                {t.beneficiaryDashboard.welcomeBack}{' '}
                <span className="text-blue-300">
                  {loggedInUser?.name || t.beneficiaryDashboard.beneficiary}
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {t.beneficiaryDashboard.description}
              </p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-auto">
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
                {t.beneficiaryDashboard.logout}
              </button>
            </div>
          </div>
        )}

        {/* If a loan is selected, show details view */}
        {selectedLoan ? (
          <LoanDetailsView loan={selectedLoan} onBack={handleBack} />
        ) : (
          <>
            {/* Top overview cards */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {/* Credit Score Card */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-4 shadow-lg shadow-blue-500/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-blue-500/10 p-2">
                      <CreditCard className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{t.beneficiaryDashboard.creditScore}</p>
                      <p className="text-xl font-semibold text-white">
                        {creditScore}
                        <span className="ml-1 text-xs text-slate-400">{t.beneficiaryDashboard.outOf}</span>
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-300">
                    {creditScore >= 80
                      ? t.beneficiaryDashboard.excellent
                      : creditScore >= 60
                      ? t.beneficiaryDashboard.good
                      : t.beneficiaryDashboard.needsImprovement}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-blue-400 to-blue-500"
                    style={{ width: `${creditScore}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  {t.beneficiaryDashboard.scoreDescription}
                </p>
              </div>

              {/* Active Loans */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-emerald-900/10 to-slate-950 p-4 shadow-lg shadow-emerald-500/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-emerald-500/10 p-2">
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{t.beneficiaryDashboard.activeLoans}</p>
                      <p className="text-xl font-semibold text-white">
                        {activeLoans.length}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-emerald-300">
                    {activeLoans.length > 0 ? t.beneficiaryDashboard.onTrack : t.beneficiaryDashboard.noActiveLoans}
                  </p>
                </div>
                <p className="text-[11px] text-slate-400">
                  {t.beneficiaryDashboard.activeLoansDescription}
                </p>
              </div>

              {/* Total Exposure */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-indigo-900/10 to-slate-950 p-4 shadow-lg shadow-indigo-500/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-indigo-500/10 p-2">
                      <Clock3 className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{t.beneficiaryDashboard.currentExposure}</p>
                      <p className="text-xl font-semibold text-white">
                        ₹{totalExposure.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleApplyLoan}
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-500 px-3 py-1 text-[11px] font-semibold text-white shadow-md hover:bg-indigo-600 transition"
                  >
                    {t.beneficiaryDashboard.newLoan}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  {t.beneficiaryDashboard.exposureDescription}
                </p>
              </div>
            </section>

            {/* Previous loans table */}
            <section className="rounded-2xl border border-slate-800 bg-slate-950/70 backdrop-blur-sm shadow-xl shadow-slate-900/40">
              <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-800">
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-white">
                    {t.beneficiaryDashboard.previousActiveLoans}
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {t.beneficiaryDashboard.loansTableDescription}
                  </p>
                </div>
                <button
                  onClick={handleApplyLoan}
                  className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-blue-700 transition"
                >
                  <CreditCard className="w-4 h-4" />
                  {t.beneficiaryDashboard.applyForNewLoan}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-900/60 text-xs text-slate-400">
                      <th className="px-4 sm:px-6 py-3 text-left font-medium">{t.beneficiaryDashboard.loanAmount}</th>
                      <th className="px-4 sm:px-6 py-3 text-left font-medium">{t.beneficiaryDashboard.tenure}</th>
                      <th className="px-4 sm:px-6 py-3 text-left font-medium">
                        {t.beneficiaryDashboard.nextInstallment}
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left font-medium">{t.beneficiaryDashboard.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loans.map((loan, idx) => (
                      <tr
                        key={loan.id}
                        onClick={() => handleRowClick(loan)}
                        className={`cursor-pointer transition ${
                          idx % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900/40'
                        } hover:bg-slate-800/80`}
                      >
                        <td className="px-4 sm:px-6 py-3 whitespace-nowrap text-slate-50">
                          ₹{loan.loanAmount.toLocaleString()}
                        </td>
                        <td className="px-4 sm:px-6 py-3 whitespace-nowrap text-slate-200">
                          {loan.tenure}
                        </td>
                        <td className="px-4 sm:px-6 py-3 whitespace-nowrap text-slate-300">
                          {loan.nextInstallment}
                        </td>
                        <td className="px-4 sm:px-6 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                              loan.status === 'Active'
                                ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                                : 'bg-slate-700/40 text-slate-200 border border-slate-600'
                            }`}
                          >
                            <span
                              className={`mr-1 h-1.5 w-1.5 rounded-full ${
                                loan.status === 'Active'
                                  ? 'bg-emerald-400'
                                  : 'bg-slate-400'
                              }`}
                            />
                            {loan.status === 'Active' ? t.beneficiaryDashboard.active : t.beneficiaryDashboard.closed}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {loans.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 sm:px-6 py-6 text-center text-sm text-slate-400"
                        >
                          {t.beneficiaryDashboard.noLoanHistory}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      {/* New Loan Application Modal */}
      {showApplicationModal && (
        <LoanApplicationModal
          formData={formData}
          isLoading={isLoading}
          applicationStatus={applicationStatus}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

// Loan Details View (beautiful full card)
const LoanDetailsView = ({ loan, onBack }) => {
  const { language } = useLanguage();
  const t = translations[language];
  return (
    <section className="mt-4">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 transition mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.beneficiaryDashboard.backToDashboard}
      </button>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/80 shadow-xl shadow-slate-900/40 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900">
          <div>
            <p className="text-xs text-slate-400">{t.beneficiaryDashboard.loanID}{loan.id}</p>
            <h2 className="text-lg sm:text-xl font-semibold text-white">
              ₹{loan.loanAmount.toLocaleString()} · {loan.tenure}
            </h2>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold border ${
              loan.status === 'Active'
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-700/40 text-slate-200 border-slate-600'
            }`}
          >
            <span
              className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                loan.status === 'Active'
                  ? 'bg-emerald-400'
                  : 'bg-slate-400'
              }`}
            />
            {loan.status === 'Active' ? t.beneficiaryDashboard.active : t.beneficiaryDashboard.closed}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 sm:px-6 py-5">
          <DetailItem label={t.beneficiaryDashboard.loanAmount} value={`₹${loan.loanAmount.toLocaleString()}`} />
          <DetailItem label={t.beneficiaryDashboard.tenure} value={loan.tenure} />
          <DetailItem label={t.beneficiaryDashboard.interestRate} value={loan.interestRate} />
          <DetailItem label={t.beneficiaryDashboard.channelPartner} value={loan.channelPartner} />
          <DetailItem label={t.beneficiaryDashboard.purposeOfLoan} value={loan.purpose} />
          {loan.status === 'Active' && (
            <DetailItem label={t.beneficiaryDashboard.nextInstallmentDate} value={loan.nextInstallment} />
          )}
        </div>

        <div className="px-4 sm:px-6 pb-5">
          <p className="text-[11px] text-slate-500">
            {t.beneficiaryDashboard.loanSupport} <span className="text-slate-200">{loan.channelPartner}</span>.
          </p>
        </div>
      </div>
    </section>
  );
};

const DetailItem = ({ label, value }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-3">
    <p className="text-[11px] text-slate-400 uppercase tracking-wide">{label}</p>
    <p className="mt-1 text-sm font-medium text-slate-50">{value}</p>
  </div>
);

// Loan Application Modal (full-screen with attractive UI)
const LoanApplicationModal = ({
  formData,
  isLoading,
  applicationStatus,
  onInputChange,
  onSubmit,
  onClose,
}) => {
  const { language } = useLanguage();
  const t = translations[language];
  const isFormFilled =
    formData.loanAmount.trim() && formData.tenure.trim() && formData.purpose.trim();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg mx-4 rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl shadow-blue-900/40 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-blue-600/10 via-slate-900 to-slate-950">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-blue-400">
              {t.beneficiaryDashboard.newLoanApplication}
            </p>
            <h2 className="text-base font-semibold text-white mt-1">
              {t.beneficiaryDashboard.applyForAdditionalSupport}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-slate-800 text-slate-300 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-5">
          {/* Initial Form */}
          {!isLoading && !applicationStatus && (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-3 py-3 mb-1">
                <p className="text-[11px] text-blue-300">
                  {t.beneficiaryDashboard.tip}
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-200">
                  {t.beneficiaryDashboard.loanAmountLabel}
                </label>
                <input
                  type="number"
                  name="loanAmount"
                  value={formData.loanAmount}
                  onChange={onInputChange}
                  placeholder={t.beneficiaryDashboard.loanAmountPlaceholder}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-200">{t.beneficiaryDashboard.tenureLabel}</label>
                <select
                  name="tenure"
                  value={formData.tenure}
                  onChange={onInputChange}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">{t.beneficiaryDashboard.selectTenure}</option>
                  <option value="6 months">{t.beneficiaryDashboard.tenureOptions.sixMonths}</option>
                  <option value="12 months">{t.beneficiaryDashboard.tenureOptions.twelveMonths}</option>
                  <option value="18 months">{t.beneficiaryDashboard.tenureOptions.eighteenMonths}</option>
                  <option value="24 months">{t.beneficiaryDashboard.tenureOptions.twentyFourMonths}</option>
                  <option value="36 months">{t.beneficiaryDashboard.tenureOptions.thirtySixMonths}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-200">
                  {t.beneficiaryDashboard.purposeOfLoanLabel}
                </label>
                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={onInputChange}
                  rows={3}
                  placeholder={t.beneficiaryDashboard.purposePlaceholder}
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  {t.beneficiaryDashboard.purposeHint}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-[11px] text-slate-500 max-w-[70%]">
                  {t.beneficiaryDashboard.submitAgreement}
                </p>
                <button
                  type="submit"
                  disabled={!isFormFilled}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-md transition ${
                    !isFormFilled
                      ? 'bg-blue-400/40 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {t.beneficiaryDashboard.submit}
                </button>
              </div>
            </form>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-10 space-y-3">
              <div className="rounded-full bg-slate-900/80 p-4 border border-slate-800">
                <Loader2 className="w-7 h-7 animate-spin text-blue-400" />
              </div>
              <p className="text-sm text-slate-200">{t.beneficiaryDashboard.processing}</p>
              <p className="text-[11px] text-slate-500 text-center max-w-xs">
                {t.beneficiaryDashboard.processingDescription}
              </p>
            </div>
          )}

          {/* Approved State */}
          {applicationStatus === 'approved' && (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center">
                <CheckCircle className="w-11 h-11 text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{t.beneficiaryDashboard.loanApproved}</h3>
              <p className="text-sm text-slate-300 text-center max-w-sm">
                {t.beneficiaryDashboard.approvedDescription}
              </p>
              <button
                onClick={onClose}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-emerald-700 transition"
              >
                {t.beneficiaryDashboard.close}
              </button>
            </div>
          )}

          {/* Pending State */}
          {applicationStatus === 'pending' && (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/40 flex items-center justify-center">
                <Clock3 className="w-10 h-10 text-amber-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                {t.beneficiaryDashboard.applicationUnderProcess}
              </h3>
              <p className="text-sm text-slate-300 text-center max-w-sm">
                {t.beneficiaryDashboard.pendingDescription}
              </p>
              <button
                onClick={onClose}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition"
              >
                {t.beneficiaryDashboard.close}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BeneficiaryDashboard;
