import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    FlatList,
    DeviceEventEmitter,
    Linking
} from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
import amapSerive from '../../common/amapService'
import Modal from 'react-native-modalbox';
import { Datepicker } from 'beeshell'

// 我的行程界面
export default class orderList extends Component {
    constructor(props) {
        super(props)
        this.state = {
            tab: [{ label: '待发车', value: 'shipment_20', count: 0 }, { label: '待接驾', value: 'shipment_19', count: 0 }, { label: '进行中', value: 'carriage_start', count: 0 },
            { label: '待结算', value: 'carriage_end', count: 0 },
            { label: '已完成', value: 'pay', count: 0 }, { label: '已取消', value: 'cancel', count: 0 }],
            tabValue: 'shipment_20',
            page: 1,
            isOver: false,
            orderList: [],
            isLoading: false,
            isOpen: false,
            isOpen: false,
            startDate: '',
            endDate: '',
            orderCount: 0
        }
    }

    async componentDidMount() {
        DeviceEventEmitter.addListener('changeOrder', () => {
            this.initList()
        })
        this.getOrder()
        this.getOrderCount()
    }


    // 获取订单数量
    getOrderCount() {
        let { startDate, endDate } = this.state
        let obj = {}
        if (startDate) {
            obj.start_date = startDate
        }
        if (endDate) {
            obj.end_date = endDate
        }
        Api.getOrderCount(obj).then(res => {
            let count = res.data?.count
            this.setState({
                orderCount: count
            })
        })
    }
  // 获取订单
    getOrder() {
        let { page, orderList, tabValue, tab, startDate, endDate } = this.state
        let obj = {
            page,
            order_status: tabValue
        }
        if (startDate) {
            obj.start_date = startDate
        }
        if (endDate) {
            obj.end_date = endDate
        }
        this.setState({ isLoading: true })
        Api.orderList(obj).then(res => {
            this.setState({ isLoading: false })
            if (res.status == 0) {
                let list = res.data.list
                let isOver = res.data.pageCount <= page
                orderList = orderList.concat(list)
                tab[0].count = res.data.shipmentCount
                tab[1].count = res.data.waitCount
                tab[2].count = res.data.carriageCount
                tab[4].count = res.data.payCount
                tab[5].count = res.data.cancelCount
                this.setState({
                    orderList,
                    isOver,
                    tab
                })
            } else {
                this.setState({
                    orderList: [],
                    isOver: true
                })
            }
        })
    }


    // 获取订单和订单数量
    async changeTab(val) {
        await this.setState({
            orderList: [],
            isOver: false,
            page: 1,
            tabValue: val
        })
        this.getOrder()
        this.getOrderCount()
    }

    tabView() {
        let { tab, tabValue } = this.state
        return (
            <View style={styles.tab_view}>
                <ScrollView horizontal style={{ height: 50, paddingHorizontal: 10 }} showsHorizontalScrollIndicator={false}>
                    {
                        tab.map((item, index) => {
                            return (
                                <TouchableOpacity onPress={() => this.changeTab(item.value)} key={index} style={styles.tab_item}>
                                    <Text style={item.value == tabValue ? { fontSize: 16, color: "#212E33", fontWeight: 'bold' } : { fontSize: 14, color: "#999999" }}>{item.label}</Text>
                                    {
                                        tabValue == item.value ?
                                            <View style={styles.fixed_bar}>
                                                <Image
                                                    source={require('../../static/tab.png')}
                                                    style={{ width: 22.5, height: 6.5 }}
                                                />
                                            </View> : null
                                    }
                                </TouchableOpacity>
                            )
                        })
                    }
                </ScrollView>
            </View>
        )
    }

    toUpload() {
        this.props.navigation.push('uploadVoucher')
    }

    toOrder(item) {
        this.props.navigation.push('orderIndex', {
            order: item
        })
    }


    setLoading(val) {
        this.setState({ isLoading: val })
    }

    async initList() {
        await this.setState({
            page: 1,
            orderList: [],
            isOver: false
        })
        this.getOrder()
        this.getOrderCount()
    }

    readyGo(item) {
        let obj = {
            order_sn: item.order_sn
        }
        this.setLoading(true)
        Api.readyGo(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.initList()
            }
        })
    }

    reachPlace(item) {
        let obj = {
            order_sn: item.order_sn
        }
        this.setLoading(true)
        Api.reachStart(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.initList()
            }
        })
    }

    depart(item) {
        let obj = {
            order_sn: item.order_sn
        }
        this.setLoading(true)
        Api.depart(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.initList()
            }
        })
    }

    async arrive(item) {
        let poi = await amapSerive.getCurrentPosition() // 获取定位
        let obj = {
            order_sn: item.order_sn,
            end_location: JSON.stringify(this.formatAddress(poi))
        }
        LOG('===>>>>', JSON.stringify(obj))
        this.setLoading(true)
        Api.arrive(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.initList()
            }
        })
    }
    finish(item) {
        this.toLocation()
        // let obj = {
        //     order_sn: item.order_sn
        // }
        // this.setLoading(true)
        // Api.finish(obj).then(res => {
        //     this.setLoading(false)
        //     util.onToast(res.msg)
        //     if (res.status == 0) {
        //         this.initList()
        //     }
        // })
    }
    formatAddress(poi) {
        let location = poi.location
        let coords = poi.coords
        let obj = {
            address: location.address,
            address_component: {
                nation: location.country,
                province: location.province,
                city: location.city,
                district: location.district,
                street: location.street,
                street_number: location.streetNumber
            },
            latitude: coords.latitude,
            longitude: coords.longitude,
            name: location.poiName
        }
        return obj
    }

    toLocation() {
        this.props.navigation.push('orderRoute')
    }

    onPhoneCall(item) {
        let obj = {
            order_sn: item.order_sn,
            identity: 'user'
        }
        Api.getVirtuallyPhone(obj).then(res => {
            LOG('====>>>>>获取用户虚拟===', res)
            if (res.status == 0) {
                let phone = res.data.phone
                let tel = 'tel:' + phone
                Linking.openURL(tel)
            }
        })
    }

    checkTrack(item) {
        let order_sn = item.order_sn
        this.props.navigation.push('orderTrack', {
            order_sn
        })
    }

    orderBtn(item) {
        let order_status = item.order_status
        if (order_status == 20) {
            return (
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => this.onPhoneCall(item)} style={[styles.btn_view, styles.left_btn]}>
                        <Text style={{ fontSize: 12, color: "#333333" }}>联系对方</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.readyGo(item)} style={[styles.btn_view, styles.right_btn]}>
                        <Text style={{ fontSize: 12, color: "#000000" }}>开始出发</Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (order_status == 19) {
            return (
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => this.toLocation()} style={[styles.btn_view, styles.left_btn]}>
                        <Text style={{ fontSize: 12, color: "#333333" }}>查看位置</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.reachPlace(item)} style={[styles.btn_view, styles.right_btn]}>
                        <Text style={{ fontSize: 12, color: "#000000" }}>我已到达</Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (order_status == 21) {
            return (
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => this.toLocation()} style={[styles.btn_view, styles.left_btn]}>
                        <Text style={{ fontSize: 12, color: "#333333" }}>查看位置</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.depart(item)} style={[styles.btn_view, styles.right_btn]}>
                        <Text style={{ fontSize: 12, color: "#000000" }}>乘客已上车</Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (order_status == 30) {
            return (
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => this.toLocation()} style={[styles.btn_view, styles.left_btn]}>
                        <Text style={{ fontSize: 12, color: "#333333" }}>查看位置</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.arrive(item)} style={[styles.btn_view, styles.right_btn]}>
                        <Text style={{ fontSize: 12, color: "#000000" }}>我已到达</Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (order_status == 31) {
            return (
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => this.toLocation()} style={[styles.btn_view, styles.left_btn]}>
                        <Text style={{ fontSize: 12, color: "#333333" }}>查看位置</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.finish(item)} style={[styles.btn_view, styles.right_btn]}>
                        <Text style={{ fontSize: 12, color: "#000000" }}>完成订单</Text>
                    </TouchableOpacity>
                </View>
            )
        } else if (order_status == 41) {
            return (
                <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity onPress={() => this.checkTrack(item)} style={[styles.btn_view, styles.right_btn]}>
                        <Text style={{ fontSize: 12, color: "#000000" }}>查看轨迹</Text>
                    </TouchableOpacity>
                </View>
            )
        }
    }

    getPayType(item) {
        if (item.motorman_payment_code == -1) {
            return '线下支付'
        } else if (item.motorman_payment_code == 1) {
            return '线上支付'
        } else {
            return item.order_status_chines
        }

    }

    _renderRows = ({ item, index }) => {
        return (
            <TouchableOpacity activeOpacity={1} onPress={() => this.toOrder(item)} key={index} style={styles.list_item}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 19, paddingBottom: 15 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 12, color: '#212E33' }}>{item.add_time}</Text>
                        <View style={styles.car_type}>
                            <Text style={{ fontSize: 10, color: "#149F80" }}>{item.motorman_info.cart_brand}</Text>
                        </View>
                    </View>
                    <Text style={{ fontSize: 12, color: "#FC7E41" }}>{item.pay_status == 20 ? (this.getPayType(item)) : item.order_status_chines}</Text>
                </View>
                <View style={styles.driver_info}>
                    <Image
                        source={require('../../static/male.png')}
                        style={{ width: 40, height: 40, borderRadius: 20 }}
                    />
                    <View style={{ flex: 1, paddingLeft: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                            <Text style={{ fontSize: 15, color: '#000000', fontWeight: 'bold' }}>{item.buyer_name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                                <Icon name={'star'} color={'#FFBC57'} size={12} />
                                <Text style={{ fontSize: 11, color: "#505050", marginLeft: 3 }}>5.0</Text>
                            </View>
                        </View>
                        <Text style={{ fontSize: 11, color: '#505050' }}>{item.trip_type ? '实时订单，请尽快联系前往' : `预约订单,请在${item.trip_time}前到达`}</Text>
                        <View style={{ flexDirection: 'row', marginTop: 15 }}>
                            <TouchableOpacity onPress={() => this.onPhoneCall(item)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Icon name={'call'} color={'#666666'} size={15} />
                                <Text style={{ fontSize: 10, color: "#505050", marginLeft: 3 }}>电话联系</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={styles.place_item}>
                    <View style={[styles.place_icon, styles.start_icon]} />
                    <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                        <View style={{ flex: 1 }}>
                            <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157', marginRight: 10 }}>{item.start_address}</Text>
                        </View>
                        {/* <Text style={{ fontSize: 12, color: "#0393DC" }}>距您2km</Text> */}
                    </View>
                </View>
                <View style={styles.place_item}>
                    <View style={[styles.place_icon, styles.end_icon]} />
                    <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row' }}>
                        <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157' }}>{item.end_address}</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 5 }}>
                    <Text>行车里程：{item.distance}公里</Text>
                    <Text style={{ fontSize: 11, color: '#E92700', fontWeight: 'bold' }}>￥<Text style={{ fontSize: 19 }}>{item.motorman_amount || 0}</Text> <Text style={{ color: "#212E33", fontWeight: 'normal' }}>元</Text></Text>
                </View>
                <View style={{ paddingVertical: 15 }}>
                    {/* <Text style={{ fontSize: 12, color: "#465157", marginBottom: 5 }}>乘车人数：2位成人+1位儿童+1位婴幼儿</Text> */}
                    <Text style={{ fontSize: 12, color: "#465157" }}>订单备注：{item.user_remark || '无'}</Text>
                </View>
                <View style={styles.list_bottom}>
                    <Text style={{ fontSize: 12, color: '#465157' }}>{item.pay_status == 20 ? `${item.pay_time}完成` : `${item.add_time}下单`}</Text>
                    {this.orderBtn(item)}
                </View>
            </TouchableOpacity>
        )
    }

    renderEmpty() {
        let { orderList, isOver, page } = this.state
        if (orderList.length == 0 && isOver && page == 1) {
            return (
                <View style={{ alignItems: 'center', paddingTop: 100 }}>
                    <Image
                        source={require('../../static/empty.png')}
                        style={{ width: 190, height: 160, marginBottom: 10 }}
                    />
                    <Text style={{ fontSize: 12, color: "#465157" }}>当前暂无行程，请前往首页接单</Text>
                </View>
            )
        } else {
            return <View />
        }
    }

    async onEndReached() {
        let { page, isOver } = this.state
        if (!isOver) {
            await this.setState({
                page: page + 1
            })
            this.getOrder()
        }
    }

    renderFooter() {
        let { isOver, orderList } = this.state
        if (orderList.length == 0) {
            return <View />
        }
        return (
            <View style={{ paddingVertical: 10, alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: "#9a9a9a" }}>{isOver ? '没有更多了' : '加载中..'}</Text>
            </View>
        )
    }

    getMax() {
        let date = new Date()
        let year = date.getFullYear()
        let max = year - 2020 + 1
        return max
    }


    async onPickDate() {
        let { start_date, end_date } = this
        let nowDate = util.dateFormat('YYYY-mm-dd', new Date())
        let startDate = start_date || nowDate
        let endDate = end_date || nowDate
        let start_num = startDate.replace(/-/g, '')
        let end_num = endDate.replace(/-/g, '')
        let now_num = nowDate.replace(/-/g, '')
        if (start_num > now_num || end_num > now_num) {
            util.onToast('开始时间或结束时间不能大于当前时间')
            return false
        }
        if (start_num > end_num) {
            util.onToast('开始时间不能大于结束时间')
            return false
        }
        await this.setState({
            startDate,
            endDate,
            isOpen: false
        })
        this.initList()
    }

    async onPickAll() {
        await this.setState({
            startDate: '',
            endDate: '',
            isOpen: false
        })
        this.initList()
    }

    dateModal() {
        let { startDate, endDate } = this.state
        let nowDate = util.dateFormat('YYYY-mm-dd', new Date())
        return (
            <Modal
                isOpen={this.state.isOpen}
                swipeToClose={false}
                backdropPressToClose={true}
                position={'bottom'}
                style={styles.date_modal}
                onClosed={() => this.setState({ isOpen: false })}
            >
                <View style={{ paddingTop: 15, alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => this.setState({ isOpen: false })} style={{
                        position: 'absolute',
                        top: 15,
                        left: 20
                    }}>
                        <Image
                            source={require('../../static/cancel_icon.png')}
                            style={{ width: 15, height: 15 }}
                        />
                    </TouchableOpacity>
                    <Text style={{
                        fontSize: 18,
                        color: "#0D111A",
                        lineHeight: 25,
                        fontWeight: "bold"
                    }}>选择日期</Text>
                </View>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 15 }}>
                    <View style={{ flex: 1, }}>
                        <Datepicker
                            proportion={[1, 1, 1]}
                            startYear={2020}
                            date={startDate || nowDate}
                            numberOfYears={this.getMax()}
                            onChange={(date) => {
                                this.start_date = date
                            }}
                        />
                    </View>
                    <Text style={{ fontSize: 14, color: "#000" }}>-</Text>
                    <View style={{ flex: 1, paddingLeft: 10 }}>
                        <Datepicker
                            proportion={[1, 1, 1]}
                            startYear={2020}
                            date={endDate || nowDate}
                            numberOfYears={this.getMax()}
                            onChange={(date) => {
                                this.end_date = date
                            }}
                        />
                    </View>
                </View>
                <View style={{ flexDirection: 'row', paddingHorizontal: 24, paddingBottom: 12 }}>
                    <TouchableOpacity onPress={() => this.onPickAll()} style={[styles.modal_btn, { backgroundColor: "#F0F1F5", marginRight: 12 }]}>
                        <Text style={{ fontSize: 14, color: "#343F52" }}>全部订单</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.onPickDate()} style={[styles.modal_btn, { backgroundColor: "#F1B603", marginLeft: 12 }]}>
                        <Text style={{ fontSize: 14, color: "#fff" }}>确定</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        )
    }

    render() {
        let { startDate, endDate } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "##F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '我的行程' }} />
                <View style={styles.count_view}>
                    <View>
                        <Text style={{ fontSize: 14, color: "#fff", marginBottom: 15 }}>总接单量</Text>
                        <Text style={{ fontSize: 18, color: "#fff" }}>接单{this.state.orderCount}笔</Text>
                        {
                            startDate && endDate ?
                                <Text style={{ fontSize: 12, color: "#fff" }}>{startDate}至{endDate}</Text> : null
                        }
                    </View>
                    <TouchableOpacity onPress={() => this.setState({ isOpen: true })}>
                        <Image
                            source={require('../../static/calendar.png')}
                            resizeMode={'cover'}
                            style={{ width: 20, height: 20, }}
                        />
                    </TouchableOpacity>
                </View>
                {this.tabView()}
                <FlatList
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 10 }}
                    data={this.state.orderList}
                    renderItem={this._renderRows}
                    ListEmptyComponent={this.renderEmpty.bind(this)}
                    ListFooterComponent={this.renderFooter.bind(this)}
                    keyExtractor={item => item.order_sn + ''}
                    showsVerticalScrollIndicator={false}
                    onEndReachedThreshold={0.1}
                    onEndReached={this.onEndReached.bind(this)}
                />
                {this.dateModal()}
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    tab_view: {
        backgroundColor: "#FFFFFF",
        height: 50,
    },
    tab_item: {
        paddingHorizontal: 15,
        height: 50,
        justifyContent: 'center',
    },
    fixed_bar: {
        position: 'absolute',
        bottom: 5,
        left: 0,
        right: 0,
        alignItems: 'center'
    },
    list_item: {
        marginBottom: 10,
        backgroundColor: "#fff",
        borderRadius: 7.5,
        paddingHorizontal: 15
    },
    car_type: {
        width: 41,
        height: 15,
        backgroundColor: "#DCF4EF",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 2.5,
        marginLeft: 10
    },
    driver_info: {
        paddingTop: 20,
        paddingHorizontal: 15,
        paddingBottom: 15,
        borderRadius: 7.5,
        elevation: 2,
        backgroundColor: "#fff",
        flexDirection: 'row',
        marginBottom: 15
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
    list_bottom: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "#EEEEEE"
    },
    btn_view: {
        width: 70,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 7.5
    },
    left_btn: {
        backgroundColor: "#F7F7F7"
    },
    right_btn: {
        backgroundColor: "#F1B603"
    },
    count_view: {
        backgroundColor: "#F1B603",
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingTop: 20,
        paddingBottom: 30,
    },
    date_modal: {
        height: 300,
        backgroundColor: "#fff",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    modal_btn: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    }
})