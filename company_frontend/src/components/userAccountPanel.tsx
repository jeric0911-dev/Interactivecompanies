"use client";
import React from 'react';

interface UserAccountPanelProps {
  userName: string;
  realMoney?: number;
  bonus?: number;
  wagerRemaining?: number;
  onAccountClick?: () => void;
}

const UserAccountPanel: React.FC<UserAccountPanelProps> = ({
  userName,
  realMoney = 0,
  bonus = 0,
  wagerRemaining = 0,
  onAccountClick
}) => {
  const formatCurrency = (amount: number) => {
    return `€${amount.toFixed(2)}`;
  };

  return (
    <div className="bg-[#16153D] border border-grey rounded-lg p-1.5 w-[180px] xl:w-[220px] shadow-lg">
      {/* Welcome and Account Button Row */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex flex-col">
          <span className="text-white text-xs leading-tight">Welcome back,</span>
          <span className="text-orange-500 text-xs font-semibold leading-tight">{userName}</span>
        </div>
        <button
          onClick={onAccountClick}
          className="bg-green-500 hover:bg-green-600 text-white px-2 py-0.5 rounded text-xs font-medium transition-colors"
        >
          Account
        </button>
      </div>

      {/* Financial Information */}
      <div className="space-y-0">
        <div className="flex justify-between items-center">
          <span className="text-white text-xs">Real Money:</span>
          <span className="text-orange-500 font-semibold text-xs">{formatCurrency(realMoney)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white text-xs">Bonus:</span>
          <span className="text-orange-500 font-semibold text-xs">{formatCurrency(bonus)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white text-xs">Wager Remaining:</span>
          <span className="text-orange-500 font-semibold text-xs">{formatCurrency(wagerRemaining)}</span>
        </div>
      </div>
    </div>
  );
};

export default UserAccountPanel;
