/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 * @flow strict-local
 */

import React, { useEffect, useState } from 'react';
import type { Node } from 'react';
import {
  Text,
  PermissionsAndroid,
  Button,
  DeviceEventEmitter
} from 'react-native';

import AmapNavi, { AMapNaviView, AmapNaviType } from './AmapNav';

const NavTestApp: () => Node = () => {

  const [initialized, setInitialized] = useState(false);

  const askPermission = async () => {

    /*
        PermissionsAndroid.PERMISSIONS.ACCESS_WIFI_STATE,
        PermissionsAndroid.PERMISSIONS.CHANGE_WIFI_STATE,
        PermissionsAndroid.PERMISSIONS.ACCESS_NETWORK_STATE,
        PermissionsAndroid.PERMISSIONS.WAKE_LOCK,
        PermissionsAndroid.PERMISSIONS.ACCESS_LOCATION_EXTRA_COMMANDS,
    */
    try {
      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION
      ]
      );

      console.log("permissions results:" + JSON.stringify(results));

      if (Object.values(results).every(it => it === 'granted')) {
        setInitialized(true);
      }
    }
    catch (e) {
      console.log("failed to request permissions: " + e);
    }
  };

  const startNav = () => {
    AmapNavi.showRouteActivity([
      {
        name: '华景新城软件园',
        longitude: 113.35661888888889,
        latitude: 23.136089444444444
      },
      {
        name: '天河公园',
        longitude: 113.36657,
        latitude: 23.12737
      }], AmapNaviType.DRIVER);
  }

  const onStartNavi = ({ naviType }) => {
    console.log("QushiNav: onStartNavi, naviType=" + naviType);
  };

  const onLocationChange = ({ lon, lat }) => {
    console.log("QushiNav: onLocationChange, lon=" + lon + ",lat=" + lat);
  };

  const onArriveDestination = ({ isSimulator }) => {
    console.log("QushiNav: onArriveDestination, isSimulator=" + isSimulator);
  };

  const onCalculateRouteSuccess = ({ pathIds }) => {
    console.log("QushiNav: onCalculateRouteSuccess, pathIds=" + pathIds);

    //AmapNavi.startNavi();
  };

  const onNaviInfoUpdate = ({retainDistance,retainTime,roadName}) => {
    console.log("QushiNav: onNaviInfoUpdate, retainDistance=" + retainDistance + ",retainTime=" + retainTime + ",roadName=" + roadName);
  }
// js的

  useEffect(() => {
    askPermission();

    let onLocationChangeListener = DeviceEventEmitter.addListener('onLocationChange', onLocationChange);
    let onArriveDestinationListener = DeviceEventEmitter.addListener('onArriveDestination', onArriveDestination);
    let onCalculateRouteSuccessListener = DeviceEventEmitter.addListener('onCalculateRouteSuccess', onCalculateRouteSuccess);
    let onStartNaviListener = DeviceEventEmitter.addListener('onStartNavi', onStartNavi);
    let onNaviInfoUpdateListener = DeviceEventEmitter.addListener('onNaviInfoUpdate', onNaviInfoUpdate);
    return () => {
      onLocationChangeListener.remove();
      onArriveDestinationListener.remove();
      onCalculateRouteSuccessListener.remove();
      onStartNaviListener.remove();
      onNaviInfoUpdateListener.remove();
    }

  }, []);

  if (!initialized) {
    return (
      <Text>还未授权，无法打开</Text>
    )
  }
  return (
    <Button title="开始导航" onPress={() => startNav()} />
  );

};

export default NavTestApp;
