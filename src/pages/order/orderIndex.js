import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import Api from '../../api/api'
// 订单详情 界面  从个人中心 我的行程  过来的订单详情
export default class orderIndex extends Component {
    constructor(props) {
        super(props);
        this.state = {
            orderData: null,
            dynamic: []
        };
    }

    componentDidMount() {
        let params = this.props.route.params
        this.setState({
            orderData: params.order
        })
        this.getDynamic(params)
    }

    getDynamic(params) {
        let obj = {
            order_sn: params.order.order_sn
        }
        Api.getDynamic(obj).then(res => {
            this.setState({
                dynamic: res.data || []
            })
        })
    }


    orderInfo(orderData) {
        return (
            <View style={styles.order_info_view}>
                <View style={styles.order_header}>
                    <Text style={{ fontSize: 20, color: '#212E33', fontWeight: 'bold' }}>出租车</Text>
                    <Text style={{ fontSize: 12, color: "#FC7E41" }}>{orderData.order_status_chines}</Text>
                </View>
                <View>
                    <View style={styles.order_info}>
                        <View style={styles.driver_info}>
                            <Image
                                source={{ uri: orderData.motorman_info.avatar }}
                                style={{ width: 40, height: 40, borderRadius: 20 }}
                            />
                            <View style={{ flex: 1, paddingLeft: 10 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                                    <Text style={{ fontSize: 15, color: '#000000', fontWeight: 'bold' }}>{orderData.motorman_info.real_name}</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                                        <Icon name={'star'} color={'#FFBC57'} size={12} />
                                        <Text style={{ fontSize: 11, color: "#505050", marginLeft: 3 }}>{orderData.motorman_info.score}</Text>
                                    </View>
                                </View>
                                <Text style={{ fontSize: 11, color: '#505050' }}>{orderData.trip_type ? '实时订单，请尽快联系前往' : `预约订单,请${orderData.trip_time}前到达`}</Text>
                            </View>
                        </View>
                        <View style={styles.order_sn_view}>
                            <View style={styles.order_type}>
                                <Text style={{ fontSize: 12, color: '#0393DC' }}>{orderData.trip_type ? '实时订单' : '预约订单'}</Text>
                            </View>
                            <Text style={{ fontSize: 12, color: '#465157', marginLeft: 5 }}>订单号:
                                {orderData.order_sn}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text
                                    style={{ fontSize: 28, color: '#212E33', fontWeight: 'bold', marginRight: 5 }}>{orderData.all_money}</Text>
                                <Text style={{ fontSize: 13, color: '#212E33', fontWeight: 'bold', marginTop: 5 }}>元</Text>
                            </View>
                            <View style={styles.price_detail}>
                                <Text style={{ fontSize: 10, color: "#149F80" }}>价格明细</Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        )
    }

    orderDynamic() {
        let { dynamic } = this.state
        return (
            <View style={styles.dynamic_view}>
                <View style={{ paddingVertical: 15 }}>
                    <Text style={{ fontSize: 14, color: "#000000", fontWeight: 'bold' }}>我的动态</Text>
                </View>
                {
                    dynamic.map((item, index) => {
                        return (
                            <View style={styles.dynamic_item} key={index}>
                                <View style={styles.active_point} />
                                <View style={{ flex: 1, paddingLeft: 10 }}>
                                    <Text style={{ fontSize: 13, color: "#000000" }}>{item.msg}</Text>
                                    <Text style={{ fontSize: 11, color: "#465157" }}>{item.add_time}</Text>
                                </View>
                            </View>
                        )
                    })
                }
            </View>
        )
    }

    orderAddress(orderData) {
        return (
            <View style={styles.dynamic_view}>
                <View style={{ paddingVertical: 15 }}>
                    <Text style={{ fontSize: 14, color: "#000000", fontWeight: 'bold' }}>起始点信息</Text>
                </View>
                <View style={{ paddingBottom: 20, paddingTop: 5 }}>
                    <View style={[styles.address_item, { marginBottom: 5 }]}>
                        <View style={styles.start_point} />
                        <View style={{ flex: 1, paddingLeft: 10 }}>
                            <Text style={{ fontSize: 13, color: '#465157' }} numberOfLines={1}>{orderData.start_address}</Text>
                        </View>
                    </View>
                    <View style={styles.address_item}>
                        <View style={styles.end_point} />
                        <View style={{ flex: 1, paddingLeft: 10 }}>
                            <Text style={{ fontSize: 13, color: '#465157' }}
                                numberOfLines={1}>{orderData.end_address || '--'}</Text>
                        </View>
                    </View>
                </View>
            </View>
        )
    }

    orderUser(orderData) {
        return (
            <View style={styles.dynamic_view}>
                <View style={{ paddingVertical: 15 }}>
                    <Text style={{ fontSize: 14, color: "#000000", fontWeight: 'bold' }}>用车信息</Text>
                </View>
                <View style={{ paddingBottom: 15 }}>
                    <View style={styles.order_user_rows}>
                        <Text style={{ fontSize: 13, color: "#465157" }}>下单用户</Text>
                        <Text style={{ fontSize: 13, color: "#465157" }}>{orderData.buyer_name}</Text>
                    </View>
                    <View style={styles.order_user_rows}>
                        <Text style={{ fontSize: 13, color: "#465157" }}>乘车时间</Text>
                        <Text style={{ fontSize: 13, color: "#465157" }}>{orderData.trip_type ? orderData.add_time : orderData.trip_time}</Text>
                    </View>
                    <View style={styles.order_user_rows}>
                        <Text style={{ fontSize: 13, color: "#465157" }}>订单要求</Text>
                        <Text style={{ fontSize: 13, color: "#465157" }}>{orderData.user_remark || '无'}</Text>
                    </View>
                </View>
            </View>
        )
    }

    render() {
        let { orderData } = this.state
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: "订单详情" }} />
                {
                    orderData ?
                        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                            <View style={{ padding: 10 }}>
                                {this.orderInfo(orderData)}
                                {this.orderDynamic(orderData)}
                                {this.orderAddress(orderData)}
                                {this.orderUser(orderData)}
                            </View>
                        </ScrollView> : null
                }
            </View>
        )
    }
}
var styles = StyleSheet.create({
    order_info_view: {
        paddingHorizontal: 15,
        paddingBottom: 30,
        backgroundColor: "#fff",
        borderRadius: 7.5,
        marginBottom: 10
    },
    order_header: {
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    order_info: {
        elevation: 2,
        backgroundColor: "#fff",
        padding: 15,
        borderRadius: 7.5,
        paddingBottom: 20,
    },
    order_user_view: {
        flexDirection: "row",
    },
    user_portrait_view: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#fff"
    },
    order_type: {
        paddingHorizontal: 5,
        height: 15,
        justifyContent: 'center',
        borderRadius: 2.5,
        backgroundColor: '#E7F5FC'
    },
    order_sn_view: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 10,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: "#f0f0f0",
        marginTop: 10
    },
    price_detail: {
        paddingHorizontal: 5,
        height: 15,
        justifyContent: 'center',
        borderRadius: 2.5,
        backgroundColor: '#DCF4EF'
    },
    dynamic_view: {
        paddingHorizontal: 15,
        backgroundColor: "#fff",
        borderRadius: 7.5,
        marginBottom: 10
    },
    dynamic_item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 20
    },
    active_point: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#3760F7'
    },
    normal_point: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#CACDD3'
    },
    address_item: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    start_point: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#0393DC'
    },
    end_point: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#FC7E41'
    },
    order_user_rows: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 5
    },
    driver_info: {
        flexDirection: 'row',
        paddingBottom: 5
    },
})