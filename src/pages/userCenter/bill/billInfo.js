import React, { Component } from 'react';
import {
    View,
    Image,
    StyleSheet,
    TextInput,
    Text,
    ScrollView,
    TouchableOpacity,
    ImageBackground,
    FlatList
} from 'react-native'
import Header from '../../../component/header'
import utils from '../../../common/utils'
import Api from '../../../api/api'
import Loading from '../../../component/loading'
export default class billInfo extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            month: '',
            months: [],
            prizeList: [],
            isOver: false,
            page: 1,
            limit: 10,
            monthAmount: 0,
            monthOrder: 0,
            summaryData:{}
        }
    }


    async componentDidMount() {
        let date = new Date()
        let month = date.getMonth() + 1
        let year = date.getFullYear()
        let list = new Array(6)
        for (let i = 0; i < 6; i++) {
            let c_month = month - i
            let c_year = year
            if (c_month <= 0) {
                c_month += 12
                c_year -= 1
            }
            let obj = {
                year: c_year,
                month: c_month
            }
            list[i] = obj
        }
        this.params = this.props.route.params
        await this.setState({
            month: { year, month },
            months: list
        })
        this.getData()
    }



    getMonthSummary() {
        let params = this.props.route.params
        let { month} = this.state
        let year = month.year
        let cMonth = String(month.month).padStart(2, '0')
        let date = year + cMonth
        LOG('====',date)
        Api.getRewardMonthTotal(date, params.type).then(res => {
            this.setState({
                summaryData: res.data
            })
        })
    }

    getData(){
        this.setLoading(true)
        this.getMonthSummary()
        this.getReward()
    }

    getReward() {
        let params = this.props.route.params
        let {page, prizeList } = this.state
        let { month} = this.state
        let year = month.year
        let cMonth = String(month.month).padStart(2, '0')
        let date = year + cMonth
        Api.getRewardMonthList(date, params.type, page).then(res => {
            this.setLoading(false)
            let list = res.data.records
            let isOver = res.data.end
            prizeList = prizeList.concat(list)
            this.setState({
                prizeList,
                isOver
            })
        })
    }


    setLoading(val) {
        this.setState({ isLoading: val })
    }

    getList() {
        let { page, limit, prizeList, month } = this.state
        let params = this.props.route.params
        let date = this.formatMonth(month.year, month.month)
        let obj = {
            type: params.type,
            page,
            limit,
            date
        }
        this.setLoading(true)
        Api.prizeInfo(obj).then(res => {
            this.setLoading(false)
            let list = res.data.list
            let isOver = res.data.pageCount <= page
            prizeList = prizeList.concat(list)
            this.setState({
                prizeList,
                isOver,
                monthAmount: res.data.monMoney,
                monthOrder: res.data.monOrderCount
            })
        })
    }




    formatMonth(year, month) {
        month = month < 10 ? `0${month}` : month
        return year + '-' + month
    }

    _renderRows = ({ item }) => {
        return (
            <View style={styles.rows_item}>
                <View style={[styles.item_between_rows,]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                         <Image
                            source={item.info.avatar ? { uri: item.info.avatar } : require('../../../static/user_avatar.png')}
                            resizeMode={'cover'}
                            style={{ width: 30, height: 30, borderRadius: 15, marginRight: 9 }}
                        />
                        <Text style={{ fontSize: 13, color: '#333333', marginLeft: 10 }}>下单人：{item.info.name}</Text>
                    </View>
                    <Text style={{ fontSize: 13, color: '#F21418' }}>+{item.reward}</Text>
                </View>
                <View style={[styles.item_between_rows, { paddingVertical: 10 }]}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>订单编号</Text>
                    <Text style={{ fontSize: 13, color: "#333333" }}>{item.orderId}</Text>
                </View>
                <View style={[styles.item_between_rows, { paddingVertical: 10 }]}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>订单金额</Text>
                    <Text style={{ fontSize: 13, color: "#333333" }}>￥{item.orderPrice}</Text>
                </View>
                <View style={[styles.item_between_rows, { paddingVertical: 10 }]}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>订单状态</Text>
                    <Text style={{ fontSize: 13, color: "#333333" }}>{item.orderStatusName}</Text>
                </View>
                <View style={[styles.item_between_rows, { paddingVertical: 10 }]}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>奖励类型</Text>
                    <Text style={{ fontSize: 13, color: "#333333" }}>{item.rewardTypeName}</Text>
                </View>
                <View style={[styles.item_between_rows, { paddingVertical: 10 }]}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>明细备注</Text>
                    <Text style={{ fontSize: 13, color: "#333333" }}>{item.remark||'--'}</Text>
                </View>
                <View style={[styles.item_between_rows, { paddingVertical: 10 }]}>
                    <View />
                    <Text style={{ fontSize: 13, color: "#666666" }}>{item.orderTime} 下单</Text>
                </View>
            </View>
        )
    }

    getStatusTxt(status) {
        switch (status) {
            case 20:
                return '待接客'
            case 30:
                return '进行中'
            case 31:
                return '待结算'
            case 40:
            case 41:
                return '已完成'
        }
    }

    async selectMonth(month) {
        await this.setState({
            month,
            page: 1,
            isOver: false,
            prizeList:[]
        })
        this.getData()
    }

    _renderHeader() {
        let { month, months, monthOrder, monthAmount,summaryData } = this.state
        return (
            <View>
                <View style={{ paddingTop: 15, paddingHorizontal: 10, backgroundColor: "#fff" }}>
                    <ImageBackground
                        source={require('../../../static/score_bg.png')}
                        style={{ width: utils.size.width - 20, height: (utils.size.width - 20) / 355 * 120, }}>
                        <View style={{ justifyContent: 'space-between', height: '100%', paddingLeft: 20, paddingTop: 25, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 13, color: '#111111' }}>{summaryData.time}月收益</Text>
                            <Text style={{ fontSize: 30, color: '#111111', fontWeight: 'bold' }}>{summaryData.totalReward} <Text style={{ fontSize: 14 }}>元</Text></Text>
                            <Text style={{ fontSize: 13, color: '#111111' }}>接单：{summaryData.orderCnt}笔</Text>
                        </View>
                    </ImageBackground>
                </View>
                <View style={{ backgroundColor: "#fff", flexDirection: 'row' }}>
                    {
                        months.map((item, index) => {
                            return (
                                <TouchableOpacity onPress={() => this.selectMonth(item)} key={index} style={styles.month_item}>
                                    <Text style={item.month == month.month ? { fontSize: 14, color: '#333333', fontWeight: 'bold' } : { fontSize: 14, color: '#999999' }}>{item.month}月</Text>
                                </TouchableOpacity>
                            )
                        })
                    }
                </View>
            </View>

        )
    }

    renderEmpty() {
        let { page, prizeList, isOver } = this.state
        if (page == 1 && prizeList.length == 0 && isOver) {
            return (
                <View style={{ paddingVertical: 120, alignItems: 'center' }}>
                    <Text>该月没产生收益</Text>
                </View>
            )
        } else {
            return <View />
        }
    }

    async onEndReached() {
        let { page, isOver } = this.state
        if (!isOver) {
            this.setState({
                page: page + 1
            })
            this.getList()
        }
    }

    renderFooter() {
        let { isOver, prizeList } = this.state
        if (prizeList.length > 0 && isOver) {
            return (
                <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                    <Text>没有更多了</Text>
                </View>
            )
        } else {
            return <View style={{ paddingVertical: 15 }} />
        }
    }

    render() {
        let { } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '收益明细' }} />
                <FlatList
                    style={{ flex: 1 }}
                    data={this.state.prizeList}
                    renderItem={this._renderRows}
                    ListHeaderComponent={this._renderHeader.bind(this)}
                    ListEmptyComponent={this.renderEmpty.bind(this)}
                    ListFooterComponent={this.renderFooter.bind(this)}
                    keyExtractor={(item, index) => index + ''}
                    showsVerticalScrollIndicator={false}
                    onEndReachedThreshold={0.1}
                    onEndReached={this.onEndReached.bind(this)}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    month_item: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: 45
    },
    rows_item: {
        paddingHorizontal: 15,
        paddingTop: 20,
        backgroundColor: "#fff",
        borderRadius: 10,
        marginTop: 10,
        paddingBottom: 10,
        marginHorizontal: 15
    },
    item_between_rows: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    }
})