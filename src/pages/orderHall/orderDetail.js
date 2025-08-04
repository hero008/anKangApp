import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    DeviceEventEmitter
} from 'react-native'
import Header from '../../component/header'
import Loading from '../../component/loading'
import Api from '../../api/api'
import util from '../../common/utils'

// 点击接单后的订单详情的界面
export default class orderDetail extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false
        }
    }

    componentDidMount() {
        this.getOrder()
    }

    // 获取订单
    async getOrder() {
        await this.setState({ isLoading: true })
        let params = this.props.route.params
        this.setState({
            orderData:params.order,
            isLoading:false
        })
    }
 // 我要接单
    acceptOrder() {
        this.setState({ isLoading: true })
        let params = this.props.route.params
        let obj = {
            order_sn: params.order.order_sn
        }

            // 订单详情界面,点击我要接单后,跳转到orderBuffer
        Api.acceptOrder(obj).then(res => {
            LOG('======>>>>>',res)
            this.setState({ isLoading: false })
            if (res.status == 0) {
                this.props.navigation.replace('orderBuffer',{
                    order_sn: params.order.order_sn,
                })
            }else{
                util.onToast(res.msg)    
            }
        })

    }
   // 拒绝订单
    refuseOrder() {
        this.setState({ isLoading: true })
        let params = this.props.route.params
        let obj = {
            order_sn: params.order.order_sn
        }
        Api.refuseOrder(obj).then(res => {
            this.setState({ isLoading: false })
            util.onToast(res.msg)
            if (res.status == 0) {
                DeviceEventEmitter.emit('changeOrder')
                this.props.navigation.pop()
            }
        })
    }
  
    // 价格明细
    toPrice() {
        let params = this.props.route.params
        this.props.navigation.push('priceDetail',{
            order_sn: params.order.order_sn
        })
    }

    render() {
        let { orderData } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '订单详情' }} />
                {
                    orderData ?
                        <View style={{ flex: 1 }}>
                            <View style={{ flex: 1 }}>
                                <View style={styles.order_info}>
                                    <View style={{ flexDirection: 'row', paddingVertical: 20 }}>
                                        <View style={{ flex: 1 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                                                <View style={styles.order_type}>
                                                    <Text style={{ fontSize: 10, color: '#0393DC' }}>{orderData.trip_type?'实时订单':'预约订单'}</Text>
                                                </View>
                                                <Text style={{ fontSize: 12, color: "#465157", marginLeft: 5 }}>订单号: {orderData.order_sn}</Text>
                                            </View>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Image
                                                    source={require('../../static/date.png')}
                                                    style={{ width: 11, height: 11, marginRight: 5 }}
                                                />
                                                <Text style={{ fontSize: 12, color: "#465157" }}>{util.dateFormat('YYYY-mm-dd HH:MM:SS', new Date(orderData.add_time * 1000))}下单</Text>
                                            </View>
                                        </View>
                                        <Text style={{ fontSize: 12, color: "#FC7E41" }}>待接单</Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: 10 }}>
                                        <Image
                                            source={orderData.userInfo.avatar?{uri:orderData.userInfo.avatar}:require('../../static/male.png')}
                                            style={{ width: 30, height: 30, borderRadius: 15, marginRight: 10 }}
                                        />
                                        <Text style={{ fontSize: 16, color: "#212E33", fontWeight: "bold" }}>{orderData.userInfo.nickname}</Text>
                                        <View style={styles.car_type}>
                                            <Text style={{ fontSize: 10, color: "#FF7B3A" }}>出租车</Text>
                                        </View>
                                    </View>
                                    <View style={styles.place_item}>
                                        <View style={[styles.place_icon, styles.start_icon]} />
                                        <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                                            <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157', marginRight: 10 }}>{orderData.startAddress}</Text>
                                            <Text style={{ fontSize: 13, color: "#465157" }}>{orderData.userMotormanDistance}km</Text>
                                        </View>
                                    </View>
                                    <View style={styles.place_item}>
                                        <View style={[styles.place_icon, styles.end_icon]} />
                                        <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row' }}>
                                            <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157' }}>{orderData.endAddress||'--'}</Text>
                                        </View>
                                    </View>
                                    <View style={{ paddingVertical: 15 }}>
                                        {/* <Text style={{ fontSize: 12, color: "#465157", marginBottom: 10 }}>乘车人数：2位成人+1位儿童+1位婴幼儿</Text> */}
                                        <Text style={{ fontSize: 12, color: "#465157" }}>订单备注：{orderData.user_remark||'无'}</Text>
                                    </View>
                                </View>
                            </View>
                            <View style={styles.price_info}>
                                <Text style={{ fontSize: 13, color: '#212E33', fontWeight: 'bold' }}>总价  <Text style={{ fontSize: 30 }}>{orderData.amountInfo.all_money}</Text> 元</Text>
                                <TouchableOpacity onPress={() => this.toPrice()} style={styles.price_detail}>
                                    <Text style={{ fontSize: 10, color: '#149F80' }}>价格明细</Text>
                                </TouchableOpacity>
                                <View style={styles.btn_view}>
                                    <TouchableOpacity onPress={() => this.refuseOrder()} style={styles.refuse_btn}>
                                        <Text style={{ fontSize: 15, color: "#FFFFFF" }}>忽略</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => this.acceptOrder()} style={styles.accept_btn}>
                                        <Text style={{ fontSize: 15, color: "#000000" }}>我要接单</Text>
                                    </TouchableOpacity>
                                </View>
                                <Text style={{ fontSize: 11, color: '#606060' }}><Text style={{ color: "#FF7B3A" }}>*</Text>确认接单后 , 将不能无故取消,否则将会面临处罚</Text>
                            </View>
                        </View> : null
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    order_info: {
        backgroundColor: "#fff",
        borderRadius: 7.5,
        margin: 10,
        paddingHorizontal: 15,
    },
    order_type: {
        height: 15,
        width: 48,
        backgroundColor: "#E7F5FC",
        borderRadius: 2.5,
        alignItems: 'center',
        justifyContent: 'center'
    },
    place_item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 5
    },
    place_icon: {
        width: 6,
        height: 6,
        borderRadius: 3
    },
    start_icon: {
        backgroundColor: "#0393DC"
    },
    end_icon: {
        backgroundColor: "#FC7E41"
    },
    order_data: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 20,
        paddingBottom: 15,
    },
    car_type: {
        backgroundColor: "#FFF0E8",
        height: 15,
        width: 48,
        borderRadius: 2.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10
    },
    price_info: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        paddingTop: 40,
        paddingBottom: 20,
        alignItems: 'center',
        paddingHorizontal: 15
    },
    price_detail: {
        backgroundColor: "#DCF4EF",
        height: 15,
        width: 48,
        borderRadius: 2.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10
    },
    btn_view: {
        width: '100%',
        flexDirection: 'row',
        marginTop: 25,
        marginBottom: 10
    },
    refuse_btn: {
        width: 145,
        height: 45,
        backgroundColor: "#999999",
        alignItems: 'center',
        justifyContent: "center",
        borderRadius: 7.5,
    },
    accept_btn: {
        flex: 1,
        marginLeft: 10,
        height: 45,
        backgroundColor: "#F1B603",
        alignItems: 'center',
        justifyContent: "center",
        borderRadius: 7.5,
    }
})