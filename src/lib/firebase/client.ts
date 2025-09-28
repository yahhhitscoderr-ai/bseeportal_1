
'use client';
import {initializeApp, getApp, getApps} from 'firebase/app';

const firebaseConfig = {
  projectId: 'studio-5709010948-a000e',
  appId: '1:600190764101:web:75f5b2a077b4d9c6378f2c',
  apiKey: 'AIzaSyDHOEcTel-SvcLqZRrvUMGjngG9pcySl7Y',
  authDomain: 'studio-5709010948-a000e.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '600190764101',
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export {app};
