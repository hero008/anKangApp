import React, { Component } from 'react';
import {
    View,
    StatusBar,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity
} from 'react-native'
import SplashScreen from 'react-native-splash-screen';
import myStorage from '../common/myStorage'
import Api from '../api/api'
import {WebView} from 'react-native-webview';
import { startTencentLocation,addLocationListener } from '../common/tencentLocation';
import amapService from '../common/amapService'
import { NativeModules,Linking } from 'react-native';
import tencentLocation from '../common/tencentLocation'
const { TencentNavigator,TencentNavigatorLauncher,CommonModule } = NativeModules;
export default class startUp extends Component {

    constructor(props) {
        super(props)
        this.state = {

        }
    }

    async componentDidMount() {
        // CommonModule.startDownload('https://chipchips3.s3.ap-southeast-1.amazonaws.com/chip/apk/test/chipchip_t_1.3.1.apk')
    //         console.log('ddddsdfsfsdf')
    //     tencentLocation.startContinuousLocation()


    //    setTimeout(() => {
    //     tencentLocation.stopContinuousLocation()
    //      tencentLocation.startSingleLocation()
    //    }, 5000);
        //  await amapService.initPermission()
        // startTencentLocation()
        // addLocationListener()
        // addLocationListener((location)=>{
        //     console.log(location,'location')
        // })
        SplashScreen.hide()
        // if(userData){
        //     this.props.navigation.replace('AppTab')
        // }else{
        //     this.props.navigation.replace('login')
        // }
    }

    getMust() {
        return new Promise((resolve) => {
            Api.isMustBindCard().then(res => {
                resolve(res.data.must)
            })
        })
    }

    onStartTencentNative() {
   try{

    console.log(TencentNavigatorLauncher,TencentNavigatorLauncher.openNativeNavigationActivity,'TencentNavigatorLauncher')
    TencentNavigatorLauncher.openNativeNavigationActivity();
    //        TencentNavigator.startNavi(
    // 39.984108, 116.308082, // 起点
    // 39.896938, 116.316483  // 终点
//   );
   }catch(e){
    console.log(e.errorCode);
   }
     const url = "qqmap://map/routeplan?type=drive&from=清华&fromcoord=39.994745,116.247282&to=怡和世家&tocoord=39.867192,116.493187&referer=L6XBZ-YPI3B-SA5UV-JKC4G-CRKEV-LHBJ4";
        // Linking.openURL(url);
    }

    async onStart() {
    

        let userData = await myStorage.getStorageJson('userData')
        if (userData) {
            LOG('======用户信息==', userData)
            let component
            if (userData.resource_status == -1 || userData.resource_status == -2) {
                component = 'recruit'
            } else if (userData.resource_status == 1) {
                component = 'registerSuc'
            } else if (userData.resource_status == 2) {
                let isMust = await this.getMust()
                if(isMust){
                    if (userData.is_bank_real === 0) {
                        component = 'login'
                    } else if (userData.is_bank_real === 1) {
                        component = 'login'
                    } else {
                        component = 'orderHall'
                    }
                }else{
                    component = 'orderHall'
                }

               
            } else {
                component = 'recruit'
            }
            console.log(component)
            this.props.navigation.replace(component)
        } else {
            this.props.navigation.replace('login')
        }

    } 




  // 最开始的界面, 立即使用
    render() {


        return (
            <View style={{ flex: 1 }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <Image
                    source={require('../static/splash.png')}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode={'cover'}
                />
                  <TouchableOpacity style={styles.start_btn1} onPress={() => this.onStartTencentNative()} >
                    <Text style={{ fontSize: 14, color: "#111111", fontWeight: "bold" }}>导航</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => this.onStart()} style={styles.start_btn}>
                    <Text style={{ fontSize: 14, color: "#111111", fontWeight: "bold" }}>立即使用</Text>
                </TouchableOpacity>
            </View>
      
        )
    }
}
const styles = StyleSheet.create({
    start_btn: {
        position: 'absolute',
        bottom: 50,
        left: 60,
        right: 60,
        height: 46,
        backgroundColor: "#F1B603",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 15
    },
    start_btn1:{
          position: 'absolute',
        bottom: 140,
        left: 60,
        right: 60,
        height: 46,
        backgroundColor: "#F1B603",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 15
    }
})