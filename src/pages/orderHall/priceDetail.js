import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView
} from 'react-native'
import Header from '../../component/header'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'

// 订单详情点击价格明细后 进入的界面
export default class priceDetail extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false
        }
    }

    componentDidMount() {
        this.getPrice()
    }
  // 获取价格明细
    getPrice() {
        this.setState({ isLoading: true })
        let params = this.props.route.params
        let obj = {
            order_sn: params.order_sn
        }
        Api.priceDetail(obj).then(res => {
            this.setState({ isLoading: false })
            if (res.status == 0) {
                this.setState({
                    priceData: res.data
                })
            } else {
                util.onToast(res.msg)
                this.props.navigation.pop()
            }
        })
    }


    render() {
        let {priceData} = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#fff" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '价格明细' }} />
                {
                    priceData ?
                        <ScrollView style={{ flex: 1 }}>
                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{ alignItems: 'center', paddingTop: 40, paddingBottom: 30 }}>
                                    <Text style={{ fontSize: 14, color: '#333333', marginBottom: 15 }}>本次订单合计</Text>
                                    <Text style={{ fontSize: 16, color: "#F24224", fontWeight: 'bold' }}>¥<Text style={{ fontSize: 30 }}>{priceData.all_money}</Text></Text>
                                    <Text style={{ fontSize: 14, color: '#666666', marginTop: 20 }}>总行车里程：{priceData.distance}公里</Text>
                                </View>
                                <View style={styles.info_view}>
                                    <Text style={{ fontSize: 12, color: "#FA8E58", lineHeight: 20 }}>上述费用为运费信息, 若产生高速费 / 停车费等代付费 , 订单完成后请用户额外支付结算; 若涉及逾时等候费用 , 请与司机线</Text>
                                </View>
                                <View style={{ paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#F2F2F2" }}>
                                    <View style={styles.price_rows}>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>运费小计</Text>
                                        <Text style={{ fontSize: 14, color: '#E92700' }}>¥ {priceData.subtotal}</Text>
                                    </View>
                                    <View style={styles.price_rows}>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>起步价 </Text>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>¥ {priceData.init_money}</Text>
                                    </View>
                                    <View style={styles.price_rows}>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>超里程费</Text>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>¥ {priceData.licheng_money}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ fontSize: 12, color: '#808080' }}>起步{priceData.init_km}公里不计费, 后续 {priceData.unit_money}元/1公里</Text>
                                    </View>
                                </View>
                                <View style={{ paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#F2F2F2" }}>
                                    <View style={styles.price_rows}>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>高速费 </Text>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>¥ {priceData.expressway_money}</Text>
                                    </View>
                                    <View style={styles.price_rows}>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>停车费 </Text>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>¥ 0.00</Text>
                                    </View>
                                    <View style={styles.price_rows}>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>其他费用 </Text>
                                        <Text style={{ fontSize: 14, color: '#000000' }}>¥ {priceData.other_money}</Text>
                                    </View>
                                </View>
                                <View style={[styles.price_rows, { paddingVertical: 18 }]}>
                                    <Text style={{ fontSize: 14, color: '#000000' }}>平台服务费 </Text>
                                    <Text style={{ fontSize: 14, color: '#E92700' }}>¥ 0.00</Text>
                                </View>
                            </View>
                        </ScrollView> : null
                }
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    info_view: {
        paddingHorizontal: 13,
        paddingVertical: 15,
        backgroundColor: "#FFFAF8",
        borderRadius: 7.5
    },
    price_rows: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10
    }
})