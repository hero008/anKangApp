import { NativeModules, NativeEventEmitter } from 'react-native';

const { LocationModule } = NativeModules;
const locationEvents = new NativeEventEmitter(LocationModule);

// 监听连续定位
locationEvents.addListener('ContinuousLocation', (data) => {
  console.log('连续定位结果:', data);

   DeviceEventEmitter.emit('ContinuousLocation',data)  // 连续定位
});

// 监听单次定位
locationEvents.addListener('SingleLocation', (data) => {
  console.log('单次定位结果:', data);
   DeviceEventEmitter.emit('SingleLocation',data)  //单次定位触发
});

export default {
  startContinuousLocation(){
   return LocationModule.startContinuousLocation();
  },
  stopContinuousLocation(){
   return LocationModule.stopContinuousLocation()
  },
  startSingleLocation(){
   return LocationModule.startSingleLocation();
  }
}

