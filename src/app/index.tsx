import React, { useState } from 'react';
import HomeScreen from '../screens/Home/HomeScreen';
import BillsScreen from '../screens/Bills/BillsScreen';
import LawsScreen from '../screens/Laws/LawsScreen';
import SessionsScreen from '../screens/Sessions/SessionsScreen';
import FeedbackScreen from '../screens/Feedback/FeedbackScreen';

export default function App() {
  const [navTab, setNavTab] = useState('home');
  const [prefilledBillId, setPrefilledBillId] = useState<string | null>(null);

  switch (navTab) {
    case 'home':
      return <HomeScreen navTab={navTab} setNavTab={setNavTab} />;
    case 'bills':
      return <BillsScreen navTab={navTab} setNavTab={setNavTab} setPrefilledBillId={setPrefilledBillId} />;
    case 'laws':
      return <LawsScreen navTab={navTab} setNavTab={setNavTab} />;
    case 'sessions':
      return <SessionsScreen navTab={navTab} setNavTab={setNavTab} />;
    case 'feedback':
      return (
        <FeedbackScreen 
          navTab={navTab} 
          setNavTab={setNavTab} 
          prefilledBillId={prefilledBillId}
          setPrefilledBillId={setPrefilledBillId}
        />
      );
    default:
      return <HomeScreen navTab={navTab} setNavTab={setNavTab} />;
  }
}
