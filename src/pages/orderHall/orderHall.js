import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    BackHandler,
    ToastAndroid,
    Linking,
    DeviceEventEmitter,
    FlatList,
    RefreshControl,
    Alert,
    Vibration,
    Platform
} from 'react-native'
import Header from '../../component/header'
import LinearGradient from 'react-native-linear-gradient';
import amapService from '../../common/amapService';
import { Geolocation, init } from '../../common/location'
import Api from '../../api/api'
import Loading from '../../component/loading'
import _BackgroundTimer from 'react-native-background-timer' // 计时器插件
import { hasNotch } from 'react-native-device-info';
import util from '../../common/utils'
import Modal from 'react-native-modalbox'
import { CommonActions } from "@react-navigation/native";
import JPush from 'jpush-react-native'
import MyStroage from '../../common/myStorage'

// 接单界面
export default class orderHall extends Component {
    constructor(props) {
        super(props)
        this.state = {
            page: 1,
            tab: 1,//1:首页 2:常用工具
            orderList: [],
            isOver: false,
            isLoading: false,
            refreshing: false,
            online: 0,
            hasNew: false,
            isOpen: false,
            userData: {},
            noticeList: [],
            isOpenNotice: false,
            newOrder: null,
            hasCur: false,
            curOrder: null
        }
    }

    async componentDidMount() {
        console.log('-----------------------------------------')
        // 地图权限
        await amapService.initPermission()
        //用于监听设备上的后退按钮事件，可以调用你自己的函数来处理后退行为
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid.bind(this));
        console.log('init')
        await amapService.init()
        setTimeout(()=>{
            // 监控为位置实时变化
            this.watchLocation()
        },1500)
        //  DeviceEventEmitter的用法和EventBus一样，都是观察响应模式。
        DeviceEventEmitter.addListener('getCurrentLocation', () => {
            this.watchAgain()
        })

        // 监控订单变化
        DeviceEventEmitter.addListener('changeOrder', () => {
            this.initOrder()
            this.getCurOrderTimer()
        })

        DeviceEventEmitter.addListener('getCurOrder', () => {
            this.getCurOrder()
        })
       //监听到登出
        DeviceEventEmitter.addListener('logout', () => {
            // 结束监听
            this.watch_id && Geolocation.clearWatch(this.watch_id)
            // 清除计时器
            this.timer && _BackgroundTimer.clearInterval(this.timer)
        })
        // 设置调试模式
        JPush.setLoggerEnable(true)
        // 初始化jpush
        await JPush.init()
        JPush.setBadge({ badge: 0, appBadge: 0 })
        let userData = await MyStroage.getStorageJson('userData') // 获取用户信息
        let obj = { "sequence": Number(userData.id), "alias": userData.motorman_sn }
        JPush.setAlias(obj) // 设置jpush 别名
        // 监听jpush
        JPush.addConnectEventListener((bool) => {
            LOG('JPush=======>>>>', bool)
            if (bool.connectEnable) {
                JPush.setAlias(obj)
            }
        })
        JPush.addTagAliasListener((res) => {
            LOG('JPush激光推送别名监控====>>>>>>>', JSON.stringify(res))
        })
        // jspush 添加通知
        JPush.addNotificationListener((res) => {
            LOG('JPush.addNotificationListener===>>>', res)
            if (res.notificationEventType == 'notificationArrived') {
                if (res.extras.mp3_url) {
                    util.playSound(res.extras.mp3_url)
                }
                if (res.extras.is_shake) {
                    Vibration.vibrate()
                }
                let action = res.extras.action
                if (action == 'system_accept' || action == 'new_order') {
                    this.getCurOrder()
                } else {
                    this.initOrder()
                }
            }
        })
        JPush.addCustomMessageListener((res) => {
            LOG('JPush.addCustomMessageListener===>>>', res)
            let action = res.extras?.action
            if (action == 'system_accept' || action == 'new_order') {
                this.getCurOrder()
            } else {
                this.initOrder()
            }
        })

        // token 过去通知
        this.logoutListener = DeviceEventEmitter.addListener('tokenErr', () => {
            this.logoutListener.remove()
            this.props.navigation.dispatch(
                CommonActions.reset({
                    index: 1,
                    routes: [
                        { name: 'Login' },
                    ],
                })
            );
        })

        this.getOnline()
        this.getCurOrder()
        this.getNotice()
        this.getCurOrderTimer()
    }


  // 递归获取大厅订单
    getCurOrderTimer() {
        this.clearCurTimer()
        this.curTimer = setInterval(() => {
            this.getUserData() // 获取用户信息
            this.getCurOrder()
        }, 5000)
    }

    clearCurTimer() {
        this.curTimer && clearInterval(this.curTimer)
        this.curTimer = null
    }
    
    // 获取通知
    getNotice() {
        Api.getNotice().then(res => {
            let list = res.data?.list
            if (list && list.length > 0) {
                this.setState({
                    noticeList: list || [],
                    isOpenNotice: true
                })
            }
        })
    }


   //订单大厅
    getCurOrder() {
        let obj = {
            type: 1
        }
        Api.orderHall(obj).then(res => {
            if (res.status == 0) {
                let data = res.data[0]
                if (data) {
                    this.setState({
                        hasCur: true,
                        curOrder: data
                    })
                    // this.toOrderRoute()
                    this.clearCurTimer()
                } else {
                    this.setState({
                        hasCur: false,
                        curOrder: null
                    })
                    this.getCurOrderTimer()
                }
            } else {
                this.getCurOrderTimer()
                this.setState({
                    hasCur: true,
                    curOrder: null
                })
            }
        })
    }


    // 获取用户信息
    getUserData() {
        Api.getUserData().then(res => {
            this.setState({
                userData: res.data || {}
            })
        })
    }
  
    //获取在线状态  获取在线状态
    getOnline() {
        Api.getOnline().then(res => {
            let online = res.data.on_line
            this.setState({
                online
            })
            // 如果在线 获取订单
            if (online) {
                this.getOrder()
                this.newOrderTimer()
            }
        })
    }
 // 开始接单和停止接单的切换
    async changeOnline(online) {
        this.setState({ isLoading: true })
        online = online == 0 ? 1 : 0

        // 在线
        if (online == 1) {
            let index = await this.getDefaultCar()
            if (index == -1) {
                //您还没有认证车辆，请先去认证车辆
                this.setState({ isLoading: false, isOpen: true })
                return false
            }
        }
        let obj = {
            on_line: online
        }
    ////上线
        Api.goOnline(obj).then(res => {
            this.setState({ isLoading: false })
            if (res.status == 0) {
                if (res.data.audio) {
                    util.playSound(res.data.audio)
                }
                this.setState({
                    online: online
                })
                if (online == 1) {
                    // 上线,获取订单
                    this.initOrder()
                } else {
                    this.timer && _BackgroundTimer.clearInterval(this.timer)
                }
            } else {
                util.onToast(res.msg)
            }

        })
    }
   //获取绑定的车辆
    getDefaultCar() {
        return new Promise((resolve) => {
            Api.getCarList().then(res => {
                let list = res.data.list
                let index = list.findIndex((item) => item.is_default)
                resolve(index)
            })
        })
    }
   // 监控位置信息
    watchAgain() {
        if (this.watch_id) {
            // Geolocation.clearWatch(this.watch_id)
        }
        setTimeout(() => {
            this.watchLocation()
        }, 1500)
    }
     //节流
    throttle(func, limit) {
        let inThrottle;

        return function() {
            const args = arguments;
            const context = this;

            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
       //  接到位置通知后,记录位置信息
    watchLocation() {
        let options = {
            enableHighAccuracy: true,//启用高精度
            timeout: 5000,//超时时间
            maximumAge: 0
        }
        // this.watch_id && Geolocation.clearWatch(this.watch_id)
        this.watch_id = Geolocation.watchPosition(async (res) => {
            LOG('==========获取坐标', res)
            let location = res.location
            let coords = res.coords
            let province = location.province
            let city = location.city
            let district = location.district
            let address = province + '/' + city + '/' + district
            let datakey = []
            datakey['lng'] = coords.longitude
            datakey['lat'] = coords.latitude
            datakey['city'] = address
            Api.saveLocation(datakey).then(res => {
                LOG('====>>>>保存坐标==', datakey, JSON.stringify(res))
            })

            this.setState({ curLat: coords.latitude, curLng: coords.longitude })


        }, (err) => {
            LOG('errrrr===>>>>>>>' + JSON.stringify(err))
            setTimeout(() => {
                this.watchLocation()
            }, 5000);
        }, options)
    }
   // 退出引用
    onBackAndroid() {
        if (this.props.navigation.isFocused()) {
            console.log('滴答滴答滴答滴答滴答滴答多大沙发沙发是打发')
            if (this.lastBackPressed && this.lastBackPressed + 1000 >= Date.now()) {
                BackHandler.exitApp();//直接退出APP
            } else {
                this.lastBackPressed = Date.now();
                ToastAndroid.show('再按一次退出应用', 1000);//提示
                return true;
            }
        }
    }
   // 初始话数据
    async initOrder(newTime = true) {
        await this.setState({
            page: 1,
            isOver: false,
            orderList: [],
            hasNew: false
        })
        this.getOrder()
        if (newTime) {
            this.newOrderTimer()
        }

    }



// 获取订单
    getOrder() {
        let { page, orderList } = this.state
        let obj = {
            page,
            type: 2
        }
        this.setState({
            refreshing: false,
            isLoading: true
        })
        Api.orderHall(obj).then(res => {
            this.setState({
                isLoading: false
            })
            if (res.status == 0) {
                let data = res.data[0]
                let pageCount = data.pageCount
                let list = data.orderList
                let nowPage = data.nowPage
                let isOver = pageCount <= nowPage
                orderList = orderList.concat(list)
                this.setState({
                    orderList,
                    isOver,
                })
            } else {
                this.setState({
                    orderList: [],
                    isOver: true
                })
            }
        })
    }

  // 获取新定单, 没5秒获取一次
    newOrderTimer() {
        this.timer && _BackgroundTimer.clearInterval(this.timer)
        this.timer = _BackgroundTimer.setInterval(() => {
            this.getNew()
        }, 5000)
    }
    // 获取新订单

    // 获取新订单接口
    getNew() {
        Api.getNewOrder().then(res => {
            LOG('=======新订单=====', res)
            if (res.status == -2) {
                this.timer && _BackgroundTimer.clearInterval(this.timer)
                return false
            }
            let has_new = res.data.has_new
            let newOrder = res.data?.orderInfo
            if (newOrder) {
                this.setState({
                    newOrder
                })
                this.initOrder(false)
            }
            this.setState({
                hasNew: has_new ? true : false
            })
            if (has_new) {
                _BackgroundTimer.clearInterval(this.timer)
            }
            if (res.data.new_order_mp3) {
                util.playSound(res.data.new_order_mp3)
            }
        })
    }

  //到 用户中心
    toUser() {
        this.props.navigation.push('userCenter')
    }

    // 到设置界面
    toSetting() {
        this.props.navigation.push('setting')
    }
  // 最上面的点击按钮
    topBar() {
        let { tab } = this.state
        return (
            <View style={styles.tab_view}>
                {/* 去用户中心 */}
                <TouchableOpacity onPress={() => this.toUser()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <Image source={require('../../static/my.png')} style={{ width: 18, height: 18 }} />
                </TouchableOpacity>
                {/* 切换 */}
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => this.setState({ tab: 1 })} style={styles.tab_item}>
                        <Text style={tab == 1 ? { fontSize: 16, color: "#111111", fontWeight: 'bold' } : { fontSize: 14, color: '#666666' }}>首页</Text>
                        {
                            tab == 1 ?
                                <View style={styles.fixed_bar}>
                                    <View style={styles.active_bar} />
                                </View> : null
                        }
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.setState({ tab: 2 })} style={styles.tab_item}>
                        <Text style={tab == 2 ? { fontSize: 16, color: "#111111", fontWeight: 'bold' } : { fontSize: 14, color: '#666666' }}>常用工具</Text>
                        {
                            tab == 2 ?
                                <View style={styles.fixed_bar}>
                                    <View style={styles.active_bar} />
                                </View> : null
                        }
                    </TouchableOpacity>
                </View>
                {/* 去设置界面 */}
                <TouchableOpacity onPress={() => this.toSetting()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <Image source={require('../../static/setting.png')} style={{ width: 18, height: 18 }} />
                </TouchableOpacity>
            </View>
        )
    }

    // 渐变

    linearGradient() {
        return <LinearGradient
            colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            locations={[0, 0.75]}
            style={[styles.black_linear_view]}
        />
    }

    rowsList() {
        let { userData } = this.state
        return (
            <View style={styles.rows_lsit}>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ height: 20, marginBottom: 5 }}>
                        <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>{userData.coin || '--'}</Text>
                    </View>
                    <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>服务分</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ height: 20, marginBottom: 5 }}>
                        <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>{userData.timeCount || '--'}</Text>
                    </View>
                    <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>服务时长</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ height: 20, marginBottom: 5 }}>
                        <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>{userData.orderCount || 0}</Text>
                    </View>
                    <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>接单量</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ height: 20, marginBottom: 5 }}>
                        <Image
                            source={require('../../static/hit.png')}
                            style={{ width: 20, height: 20 }}
                        />
                    </View>
                    <Text style={{ fontSize: 14, color: '#212E33', fontWeight: 'bold' }}>热力图</Text>
                </View>
            </View>
        )
    }
 // 去订单详情  拒绝该单, 渠道订单详情
    toOrder(order) {
        this.props.navigation.push('orderDetail', {
            order,
        })
        this.initOrder()
    }



    _renderRows = ({ item, index }) => {
        return (
            <View style={styles.order_item}>
                <View style={[styles.status_box, { backgroundColor: item.trip_type == 0 ? '#FF7A3A' : '#E92700' }]}>
                    <Text style={{ fontSize: 14, color: "#FFFFFF" }}>{item.is_friend ? '代叫' : ''}{item.trip_type == 0 ? '预约单' : '实时单'}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: 10 }}>
                    <Image
                        source={{ uri: item.userInfo.avatar }}
                        style={{ width: 30, height: 30, borderRadius: 15, marginRight: 10 }}
                    />
                    <Text style={{ fontSize: 16, color: "#212E33", fontWeight: "bold" }}>{item.userInfo.nickname}</Text>
                </View>
                <View style={styles.place_item}>
                    <View style={[styles.place_icon, styles.start_icon]} />
                    <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                        <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157', marginRight: 10 }}>{item.startAddress}</Text>
                        <Text style={{ fontSize: 13, color: "#465157" }}>{item.motorman_user_distance}km</Text>
                    </View>
                </View>
                <View style={styles.place_item}>
                    <View style={[styles.place_icon, styles.end_icon]} />
                    <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row' }}>
                        <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157' }}>{item.endAddress || '--'}</Text>
                    </View>
                </View>
                <View style={styles.order_info}>
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12, color: "#465157", marginBottom: 10 }}>{item.trip_type ? '实时订单,请尽快联系前往' : `预约订单,请在${item.trip_time}前到达`}</Text>
                        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ fontSize: 12, color: "#465157" }}>订单备注：{item.user_remark || '无'}</Text>
                            <Text style={{ fontSize: 12, color: "#465157" }}>预计行驶：{item.distance}KM</Text>
                        </View>
                    </View>
                    <View style={{ paddingLeft: 30 }}>
                        <Text style={{ fontSize: 11, color: '#E92700', fontWeight: "bold" }}>￥<Text style={{ fontSize: 19 }}>{item.amountInfo.all_money}</Text> <Text style={{ color: "#212E33" }}>元</Text></Text>
                    </View>
                </View>
                <View style={styles.btn_view}>
                    <TouchableOpacity onPress={() => this.toOrder(item)} style={styles.refuse_btn}>
                        <Text style={{ fontSize: 12, color: '#333333' }}>拒绝该单</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.toOrder(item)} style={styles.accpet_btn}>
                        <Text style={{ fontSize: 12, color: '#333333' }}>我要接单</Text>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

     // 打开高德地图搜索附近
    thirdJump(type) {
        let url
        if(Platform.OS=='ios'){
             url = 'iosamap://poi?sourceApplication=金康出行&name=' + type + '&dev=0'
        }else{
            url = 'androidamap://arroundpoi?sourceApplication=金康出行&keywords=' + type + '&dev=0'
        }
        Linking.canOpenURL(url).then(supported => {
            if (!supported) {
                LOG('==>>>不支持')
                util.onToast('无法打开高德地图搜索地点,请先安装高德地图')
            } else {
                return Linking.openURL(url);
            }
        }).catch(err => util.onToast('无法打开高德地图搜索地点,请先安装高德地图') );
    }

    // 没有订单
    renderEmpty() {
        let { orderList, isOver } = this.state
        if (orderList.length == 0 && isOver) {
            return (
                <View style={{ paddingVertical: 150, alignItems: 'center' }}>
                    <Text>还没有订单</Text>
                </View>
            )
        } else {
            return <View />
        }
    }
 // 没有更多了
    renderFooter() {
        let { isOver, orderList } = this.state
        if (isOver && orderList.length > 0) {
            return (
                <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                    <Text style={{ fontSize: 12, color: "#9a9a9a" }}>没有更多了</Text>
                </View>
            )
        } else {
            return <View style={{ height: 20 }} />
        }
    }
  

    // 加载更多 上拉加载
    async onEndReached() {
        let { page, isOver } = this.state
        if (!isOver) {
            await this.setState({
                page: page + 1
            })
            this.getOrder()
        }
    }
// 下拉刷新
    async onRefresh() {
        await this.setState({
            page: 1,
            isOver: false,
            orderList: [],
            refreshing: true
        })
        this.getOrder()
    }

    // 去我的车辆
    toCar() {
        this.setState({ isOpen: false })
        this.props.navigation.push('myCar')
    }
   // 提示去车辆认证弹框
    warnModal() {
        return (
            <Modal
                isOpen={this.state.isOpen}
                swipeToClose={false}
                backdropPressToClose={true}
                position={'bottom'}
                style={styles.modal_view}
                onClosed={() => this.setState({ isOpen: false })}
            >
                <View style={{ padding: 15, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                    <Text style={{ fontSize: 16, color: "#333" }}>您还没有认证车辆，请先去认证车辆</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingVertical: 15, alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity onPress={() => this.setState({ isOpen: false })} style={[styles.modal_btn, { backgroundColor: "#FF7B3A" }]}>
                        <Text style={{ fontSize: 12, color: "#fff" }}>取消</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.toCar()} style={[styles.modal_btn, { backgroundColor: "#0393DC" }]}>
                        <Text style={{ fontSize: 12, color: "#fff" }}>去认证</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }
  // 公告提示弹框
    noticeModal() {
        let { noticeList } = this.state
        if (noticeList.length == 0) {
            return false
        }
        let item = noticeList[0]
        return (
            <Modal
                isOpen={this.state.isOpenNotice}
                swipeToClose={false}
                backdropPressToClose={true}
                position={'center'}
                style={styles.notice_modal}
                onClosed={() => this.setState({ isOpenNotice: false })}
            >
                <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                    <Text>公告</Text>
                </View>
                <View style={{ flex: 1, paddingHorizontal: 15 }}>
                    <Text numberOfLines={3}>{item.profile}</Text>
                    <Image
                        source={{ uri: item.pictrue }}
                        resizeMode={'cover'}
                        style={{ width: '100%', height: 150 }}
                    />
                </View>
                <View style={{ padding: 15, flexDirection: 'row', }}>
                    <TouchableOpacity onPress={() => this.checkNotice(item)} style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={{ color: '#0393DC' }}>查看</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.setState({ isOpenNotice: false })} style={{ flex: 1, alignItems: 'center' }}>
                        <Text>关闭</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }
// 查看公告详情
    checkNotice(item) {
        this.setState({ isOpenNotice: false })
        this.props.navigation.push('articleDetail', {
            article_id: item.id,
            title: item.title
        })
    }
// 隐藏订单弹框
    hideOrderModal() {
        this.setState({ hasNew: false })
        this.initOrder()
    }
  // 接单
    acceptOrder(order) {
        this.setState({ hasNew: false })
        let { orderList } = this.state
        let data = orderList.find((item) => {
            return item.order_sn == order.order_sn
        })
        if (data) {
            this.toOrder(data)
        } else {
            util.onToast('订单已取消或已被接单')
        }
    }
 

    // 新订单弹框
    newOrderModal() {
        let { newOrder } = this.state
        if (!newOrder) {
            return false;
        }
        return (
            <Modal
                isOpen={this.state.hasNew}
                swipeToClose={false}
                backdropPressToClose={true}
                position={'center'}
                style={styles.new_order_modal}
                onClosed={() => this.hideOrderModal()}
            >
                <View style={styles.order_modal}>
                    <View style={{ alignItems: 'center', paddingBottom: 20, }}>
                        <Text style={{ fontSize: 16, color: "#333" }}>有新的订单</Text>
                    </View>
                    <View style={[styles.status_box, { backgroundColor: '#FF7A3A' }]}>
                        <Text style={{ fontSize: 14, color: "#FFFFFF" }}>{newOrder.is_friend ? '代叫' : ''}{newOrder.trip_type == 0 ? '预约单' : '实时单'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginBottom: 15 }}>
                        <View style={{ flex: 1, }}>
                            <Text style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>距您{newOrder.motorman_user_distance}公里</Text>
                            <Text style={{ fontSize: 14, color: "#333" }}>预计优惠：{newOrder.end_info?(newOrder.favourableMoney ? `${newOrder.favourableMoney}元` : '--'):'未知'}</Text>
                        </View>
                        <View style={{ flex: 1, }}>
                            <Text style={{ fontSize: 14, color: "#333", marginBottom: 10 }}>总行程：{newOrder.end_info?`${newOrder.order_distance}公里`:'未知'}</Text>
                            <Text style={{ fontSize: 14, color: "#333" }}>预计信息费：{newOrder.end_info?`${newOrder.estimate_amount}元`:'未知'}</Text>
                        </View>
                    </View>
                    <View style={{marginBottom: 15}}>
                        <Text style={{ fontSize: 14, color: "#333" }}>发单时间：{newOrder.add_time}</Text>
                    </View>

                    <View style={styles.place_item}>
                        <View style={[styles.place_icon, styles.start_icon]} />
                        <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                            <Text numberOfLines={2} style={{ fontSize: 14, color: '#465157', marginRight: 10 }}>{newOrder.start_info}</Text>
                            {/* <Text style={{ fontSize: 14, color: "#465157" }}>{newOrder.motorman_user_distance}km</Text> */}
                        </View>
                    </View>
                    <View style={styles.place_item}>
                        <View style={[styles.place_icon, styles.end_icon]} />
                        <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row' }}>
                            <Text numberOfLines={2} style={{ fontSize: 14, color: '#465157' }}>{newOrder.end_info || '--'}</Text>
                        </View>
                    </View>
                    {/* <View style={styles.order_info}>
                        <Text style={{ fontSize: 12, color: "#465157" }}>预计行驶：{newOrder.order_distance || '--'}KM</Text>
                        {
                            newOrder.estimate_amount ?
                                <View style={{ paddingLeft: 30 }}>
                                    <Text style={{ fontSize: 11, color: '#E92700', fontWeight: "bold" }}>￥<Text style={{ fontSize: 19 }}>{newOrder.estimate_amount}</Text> <Text style={{ color: "#212E33" }}>元</Text></Text>
                                </View> : null
                        }

                    </View> */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 10 }}>
                        <TouchableOpacity onPress={() => this.hideOrderModal()} style={[styles.modal_order_btn, { backgroundColor: '#F7F7F7' }]}>
                            <Text style={{ fontSize: 14, color: "#333333" }}>忽略</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => this.acceptOrder(newOrder)} style={[styles.modal_order_btn, { backgroundColor: "#F1B603", marginLeft: 20 }]}>
                            <Text style={{ fontSize: 14, color: "#333333" }}>接单</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        )
    }

    // 有进行中的订单
    curOrderModal() {
        let { hasCur, curOrder } = this.state
        if (!curOrder) {
            return false;
        }
        return (
            <Modal
                isOpen={hasCur}
                swipeToClose={false}
                backdropPressToClose={false}
                position={'center'}
                style={styles.new_order_modal}
                onClosed={() => this.setState({ hasCur: false })}
            >
                <View style={styles.order_modal}>
                    <View style={{ alignItems: 'center', paddingBottom: 20, }}>
                        <Text style={{ fontSize: 15, color: "#333" }}>您有一笔进行中的订单</Text>
                    </View>

                    <View style={{ flexDirection: 'row', marginBottom: 10  }}>
                        <View style={{ flex: 1, }}>
                            <Text style={{ fontSize: 14, color: "#333", }}>距您{curOrder.motorman_user_distance}公里</Text>
                        </View>
                        <View style={{flex:1}}>
                            <Text style={{ fontSize: 14, color: "#333",}}>总行程：{curOrder.endAddress?`${curOrder.distance}公里`:'未知'}</Text>
                        </View>
                    </View>
                    <View style={{marginBottom: 10}}>
                        <Text style={{ fontSize: 14, color: "#333" }}>预计信息费：{curOrder.endAddress?`${curOrder.amountInfo.platform_money}元`:'未知'}</Text>
                    </View>
                    <View style={{marginBottom: 10}}>
                        <Text style={{ fontSize: 14, color: "#333" }}>预计优惠：{curOrder.endAddress?(curOrder.amountInfo.reduced_money ? `${curOrder.amountInfo.reduced_money}元` : '--'):'未知'}</Text>
                    </View>
                    <View style={{marginBottom: 20}}>
                        <Text style={{ fontSize: 14, color: "#333" }}>发单时间：{curOrder.add_time}</Text>
                    </View>

                    <View style={styles.place_item}>
                        <View style={[styles.place_icon, styles.start_icon]} />
                        <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                            <Text style={{ fontSize: 14, color: '#465157', marginRight: 10 }}>{curOrder.startAddress}</Text>
                        </View>
                    </View>
                    <View style={styles.place_item}>
                        <View style={[styles.place_icon, styles.end_icon]} />
                        <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row' }}>
                            <Text style={{ fontSize: 14, color: '#465157' }}>{curOrder.endAddress || '--'}</Text>
                        </View>
                    </View>
                    {/* <View style={styles.order_info}>
                        <View>
                            <Text style={{ fontSize: 12, color: "#465157" }}>订单类型:{curOrder.Ordersource}</Text>
                            <Text style={{ fontSize: 12, color: "#465157" }}>预计行驶：{curOrder.distance || '--'}KM</Text>
                        </View>
                        {
                            curOrder.amountInfo ?
                                <View style={{ paddingLeft: 30 }}>
                                    <Text style={{ fontSize: 11, color: '#E92700', fontWeight: "bold" }}>￥<Text style={{ fontSize: 19 }}>{curOrder.amountInfo.all_money}</Text> <Text style={{ color: "#212E33" }}>元</Text></Text>
                                </View> : null
                        }

                    </View> */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical:10 }}>
                        <TouchableOpacity onPress={() => this.setState({ hasCur: false })} style={[styles.modal_order_btn, { backgroundColor: '#F7F7F7' }]}>
                            <Text style={{ fontSize: 14, color: "#333333" }}>稍后处理</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => this.toOrderRoute()} style={[styles.modal_order_btn, { backgroundColor: "#F1B603", marginLeft: 20 }]}>
                            <Text style={{ fontSize: 14, color: "#333333" }}>立即前往</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        )
    }

    toOrderRoute() {
        this.setState({ hasCur: false })
        this.props.navigation.push('orderRoute')
    }

    render() {
        let { tab, online } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ hideBack: true, title: '接单大厅' }} />
                {this.topBar()}
                {
                    tab == 1 ?
                        <View style={{ flex: 1 }}>
                            {this.rowsList()}
                            <View style={{ flex: 1 }}>
                                {this.linearGradient()}
                                {
                                    online ?
                                        <View style={{ flex: 1 }}>
                                            {/* 订单 */}
                                            <FlatList
                                                scrollEnabled={true}
                                                refreshControl={<RefreshControl refreshing={this.state.refreshing} onRefresh={() => this.onRefresh()} />}
                                                style={{ flex: 1 }}
                                                data={this.state.orderList}
                                                renderItem={this._renderRows}
                                                ListEmptyComponent={this.renderEmpty.bind(this)}
                                                ListFooterComponent={this.renderFooter.bind(this)}
                                                keyExtractor={item => item.order_sn + ''}
                                                showsVerticalScrollIndicator={false}
                                                onEndReachedThreshold={0.1}
                                                onEndReached={this.onEndReached.bind(this)}
                                            />
                                        </View> : null
                                }
                            </View>
                            {
                                this.state.isOpen ? null :
                                    <View style={{ position: 'absolute', bottom: 40, left: 0, right: 0, alignItems: 'center' }}>
                                        <TouchableOpacity onPress={() => this.changeOnline(online)} style={styles.online_btn}>
                                            <Text style={{ fontSize: 14, color: "#333" }}>{online ? '停止接单' : '开始接单'}</Text>
                                        </TouchableOpacity>
                                    </View>
                            }
                        </View> :
                        <View style={styles.tool_list}>
                            <TouchableOpacity onPress={() => this.thirdJump('美食')} style={{ flex: 1, alignItems: 'center' }}>
                                <Image
                                    source={require('../../static/tool_4.png')}
                                    style={{ width: 40, height: 40, marginBottom: 10 }}
                                />
                                <Text style={{ fontSize: 12, color: "#333333" }}>美食</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.thirdJump('充电桩')} style={{ flex: 1, alignItems: 'center' }}>
                                <Image
                                    source={require('../../static/tool_3.png')}
                                    style={{ width: 40, height: 40, marginBottom: 10 }}
                                />
                                <Text style={{ fontSize: 12, color: "#333333" }}>充电桩</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.thirdJump('加油站')} style={{ flex: 1, alignItems: 'center' }}>
                                <Image
                                    source={require('../../static/tool_2.png')}
                                    style={{ width: 40, height: 40, marginBottom: 10 }}
                                />
                                <Text style={{ fontSize: 12, color: "#333333" }}>加油站</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => this.thirdJump('公厕')} style={{ flex: 1, alignItems: 'center' }}>
                                <Image
                                    source={require('../../static/tool_1.png')}
                                    style={{ width: 40, height: 40, marginBottom: 10 }}
                                />
                                <Text style={{ fontSize: 12, color: "#333333" }}>公厕</Text>
                            </TouchableOpacity>
                        </View>
                }
                {this.warnModal()}
                {this.noticeModal()}
                {this.newOrderModal()}
                {this.curOrderModal()}
                {this.state.isLoading && <Loading />}
            </View >
        )
    }
}
const styles = StyleSheet.create({
    tab_view: {
        height: 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#fff",
        paddingVertical: 10,
    },
    tab_item: {
        height: 44,
        justifyContent: 'center',
        paddingHorizontal: 15
    },
    fixed_bar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center'
    },
    active_bar: {
        width: 15,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#F1B603'
    },
    rows_lsit: {
        flexDirection: 'row',
        paddingVertical: 15,
        backgroundColor: "#fff"
    },
    black_linear_view: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 10,
        zIndex: 1
    },
    order_item: {
        marginHorizontal: 10,
        marginTop: 10,
        backgroundColor: "#fff",
        borderRadius: 7.5,
        paddingHorizontal: 15,
        paddingTop: 15
    },
    place_item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 5
    },
    place_icon: {
        width: 8,
        height: 8,
        borderRadius: 4
    },
    start_icon: {
        backgroundColor: "#0393DC"
    },
    end_icon: {
        backgroundColor: "#FC7E41"
    },
    order_info: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 20,
        paddingBottom: 15,
    },
    btn_view: {
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "#EEEEEE",
        flexDirection: 'row',
        justifyContent: "flex-end"
    },
    refuse_btn: {
        backgroundColor: "#F7F7F7",
        height: 28,
        borderRadius: 14,
        width: 70,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 7.5
    },
    accpet_btn: {
        backgroundColor: "#F1B603",
        height: 28,
        borderRadius: 14,
        width: 70,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 7.5
    },
    tool_list: {
        flexDirection: 'row',
        paddingVertical: 20,
        backgroundColor: "#fff"
    },
    status_box: {
        width: 80,
        height: 34,
        borderTopRightRadius: 7.5,
        borderBottomLeftRadius: 7.5,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        top: 0,
        right: 0,
    },
    online_btn: {
        height: 44,
        width: 150,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        elevation: 2
    },
    new_order_btn: {
        width: 140,
        height: 38,

        alignItems: 'center',
        justifyContent: 'center',
    },
    gradient_btn: {
        width: 140,
        height: 38,
        elevation: 2,
        backgroundColor: "#fff",
        borderRadius: 19,
    },
    modal_view: {
        height: 200,
        backgroundColor: "#fff",
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        zIndex: 9
    },
    modal_btn: {
        height: 36,
        justifyContent: 'center',
        borderRadius: 18,
        width: 80,
        marginHorizontal: 10,
        alignItems: 'center'
    },
    notice_modal: {
        width: util.size.width - 50,
        height: 300,
        backgroundColor: '#fff',
        borderRadius: 10,
        zIndex: 99
    },
    new_order_modal: {
        height: 570,
        width: util.size.width - 60,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent'
    },
    order_modal: {
        backgroundColor: "#fff",
        width: '100%',
        borderRadius: 10,
        paddingHorizontal: 20,
        paddingVertical: 10
    },
    modal_order_btn: {
        flex: 1,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 22
    }
})
