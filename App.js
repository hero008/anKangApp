import React, { Component } from 'react';
import {
    View
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CardStyleInterpolators, createStackNavigator, } from '@react-navigation/stack';
import amapService from './src/common/amapService'
import api from './src/api/api'
import _BackgroundTimer from 'react-native-background-timer';
import myStorage from './src/common/myStorage'


const Stack = createStackNavigator()
const Tab = createBottomTabNavigator();


import startUp from './src/pages/startUp';//启动页面
import orderHall from './src/pages/orderHall/orderHall';//接单大厅
import orderDetail from './src/pages/orderHall/orderDetail';//接单详情
import orderRoute from './src/pages/orderHall/orderRoute';//订单路线
import priceDetail from './src/pages/orderHall/priceDetail';//价格明细
import userCenter from './src/pages/userCenter/userCenter';//个人中心
import security from './src/pages/userCenter/security';//安全中心
import changePassword from './src/pages/userCenter/changePassword';//修改密码
import myCancel from './src/pages/userCenter/myCancel';//我的取消
import myComment from './src/pages/userCenter/myComment';//我的评价
import serviceScore from './src/pages/userCenter/serviceScore';//我的服务分
import orderList from './src/pages/order/orderList';//我的行程
import uploadVoucher from './src/pages/order/uploadVoucher';//上传凭证
import orderIndex from './src/pages/order/orderIndex';//订单详情
import recruit from './src/pages/driver/recruit';//司机招募
import registerType from './src/pages/driver/registerType';//立即注册
import register from './src/pages/driver/register';//注册司机
import bindBank from './src/pages/login/bindBank';//司机进件
import bindBankState from './src/pages/login/bindBankState';//进件审核状态
import getBankCode from './src/pages/login/getBankCode';//校验验证码;
import common from './src/pages/userCenter/common';//通用
import feedback from './src/pages/userCenter/feedback';//意见反馈
import messageCenter from './src/pages/userCenter/messageCenter';//消息中心
import articleDetail from './src/pages/userCenter/articleDetail';//文章详情
import userInfo from './src/pages/userCenter/userInfo';//用户资料
import myBill from './src/pages/userCenter/bill/myBill';//我的账单
import billInfo from './src/pages/userCenter/bill/billInfo';//奖金明细
import withdrawal from './src/pages/userCenter/bill/withdrawal';//申请提现
import channel from './src/pages/userCenter/bill/channel';//提现频道
import fillChannel from './src/pages/userCenter/bill/fillChannel';//设置提现渠道
import selectOrder from './src/pages/userCenter/bill/selectOrder';//选择提现订单
import applyWithdrawal from './src/pages/userCenter/bill/applyWithdrawal';//申请提现
import login from './src/pages/login/login';//登录
import userRegister from './src/pages/login/userRegister';//用户注册
import forgetPassword from './src/pages/login/forgetPassword';//忘记密码
import setting from './src/pages/orderHall/setting';//模式设置
import audioScope from './src/pages/userCenter/audioScope';//行程录音
import question from './src/pages/userCenter/question';//常见问题
import cancelOrder from './src/pages/order/cancelOrder';//取消订单
import myCar from './src/pages/userCenter/myCar';//我的车辆
import registerSuc from './src/pages/driver/registerSuc';//注册成功
import carAuth from './src/pages/userCenter/carAuth';//认证车辆
import orderTrack from './src/pages/order/orderTrack';//行驶轨迹
import orderBuffer from './src/pages/orderHall/orderBuffer';//接单状态
import bankCard from './src/pages/userCenter/bill/bankCard';//我的银行卡
import bindIDCard from './src/pages/login/bindIDCard';//绑定身份证



export default function App() {
    return (
        <View style={{ flex: 1 }}>
            <NavigationContainer>
                <Stack.Navigator
                    screenOptions={{
                        headerShown: false,
                        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS
                    }}
                >
                    <Stack.Screen name={'startUp'} component={startUp} />
                    <Stack.Screen name={'orderHall'} component={orderHall} />
                    <Stack.Screen name={'orderDetail'} component={orderDetail} />
                    <Stack.Screen name={'orderRoute'} component={orderRoute} />
                    <Stack.Screen name={'priceDetail'} component={priceDetail} />
                    <Stack.Screen name={'userCenter'} component={userCenter} />
                    <Stack.Screen name={'security'} component={security} />
                    <Stack.Screen name={'changePassword'} component={changePassword} />
                    <Stack.Screen name={'myCancel'} component={myCancel} />
                    <Stack.Screen name={'myComment'} component={myComment} />
                    <Stack.Screen name={'serviceScore'} component={serviceScore} />
                    <Stack.Screen name={'orderList'} component={orderList} />
                    <Stack.Screen name={'uploadVoucher'} component={uploadVoucher} />
                    <Stack.Screen name={'orderIndex'} component={orderIndex} />
                    <Stack.Screen name={'recruit'} component={recruit} />
                    <Stack.Screen name={'registerType'} component={registerType} />
                    <Stack.Screen name={'register'} component={register} />
                    <Stack.Screen name={'common'} component={common} />
                    <Stack.Screen name={'feedback'} component={feedback} />
                    <Stack.Screen name={'messageCenter'} component={messageCenter} />
                    <Stack.Screen name={'articleDetail'} component={articleDetail} />
                    <Stack.Screen name={'userInfo'} component={userInfo} />
                    <Stack.Screen name={'myBill'} component={myBill} />
                    <Stack.Screen name={'billInfo'} component={billInfo} />
                    <Stack.Screen name={'withdrawal'} component={withdrawal} />
                    <Stack.Screen name={'channel'} component={channel} />
                    <Stack.Screen name={'fillChannel'} component={fillChannel} />
                    <Stack.Screen name={'login'} component={login} />
                    <Stack.Screen name={'userRegister'} component={userRegister} />
                    <Stack.Screen name={'bindBank'} component={bindBank} />
                    <Stack.Screen name={'bindBankState'} component={bindBankState} />
                    <Stack.Screen name={'getBankCode'} component={getBankCode} />
                    <Stack.Screen name={'forgetPassword'} component={forgetPassword} />
                    <Stack.Screen name={'setting'} component={setting} />
                    <Stack.Screen name={'audioScope'} component={audioScope} />
                    <Stack.Screen name={'question'} component={question} />
                    <Stack.Screen name={'cancelOrder'} component={cancelOrder} />
                    <Stack.Screen name={'myCar'} component={myCar} />
                    <Stack.Screen name={'registerSuc'} component={registerSuc} />
                    <Stack.Screen name={'carAuth'} component={carAuth} />
                    <Stack.Screen name={'orderTrack'} component={orderTrack}/>
                    <Stack.Screen name={'orderBuffer'} component={orderBuffer}/>
                    <Stack.Screen name={'selectOrder'} component={selectOrder}/>
                    <Stack.Screen name={'applyWithdrawal'} component={applyWithdrawal}/>
                    <Stack.Screen name={'bankCard'} component={bankCard}/>
                    <Stack.Screen name={'bindIDCard'} component={bindIDCard}/>
                </Stack.Navigator>
            </NavigationContainer>
        </View>
    );
}


global.LOG = (...args) => {
    console.log('/------------------------------\\');
    console.log(...args);
    console.log('\\------------------------------/');
    return args[args.length - 1];
};