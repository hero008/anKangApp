import React, { Component } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, TextInput, Image, FlatList } from 'react-native'
import Header from '../../../component/header'
import Api from '../../../api/api'
import Loading from '../../../component/loading'
export default class selectOrder extends Component {
    constructor(props) {
        super(props);
        this.state = {
            page: 1,
            limit: 10,
            orders: [],
            isOver: false,
            isLoading: false,
            activeIds: [],
            totalAmount: 0
        };
    }



    componentDidMount() {
        this.getList()
    }

    getList() {
        let { page, limit, orders } = this.state
        let obj = {
            page,
            pageSize: limit,
            assetType: 2
        }
        this.setState({ isLoading: true })
        Api.getCashOrder(obj).then(res => {
            this.setState({ isLoading: false })
            let list = res.data.records
            let isOver = res.data.end
            orders = orders.concat(list)
            this.setState({
                orders,
                isOver
            })
        })
    }


    getIsActive(id) {
        let { activeIds } = this.state
        let index = activeIds.findIndex((item) => item == id)
        return index
    }


    setActive(item) {
        let id = item.id
        let { activeIds,totalAmount } = this.state
        let index = this.getIsActive(id)
        if (index >= 0) {
            activeIds.splice(index, 1)
            totalAmount -=Number(item.value)
        } else {
            activeIds.push(id)
            totalAmount +=Number(item.value)
        }
        this.setState({ activeIds,totalAmount })
    }

    _renderRows = ({ item, index }) => {
        return (
            <View style={styles.list_item}>
                <TouchableOpacity onPress={() => this.setActive(item)} style={{ paddingRight: 15, paddingTop: 12 }}>
                    {
                        this.getIsActive(item.id) >= 0 ?
                            <Image
                                source={require('../../../static/succ.png')}
                                resizeMode={'cover'}
                                style={{ width: 20, height: 20 }}
                            /> :
                            <View style={styles.active_circle} />
                    }
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <View style={styles.record_between}>
                        <Text style={{ fontSize: 15, color: "#333333" }}>订单 {item.orderId}</Text>
                        <Text style={{ fontSize: 12, color: "#333333" }}>{item.detail}</Text>
                    </View>
                    <View style={styles.record_between}>
                        <Text style={{ fontSize: 12, color: "#999999" }}>{item.orderUname}下单</Text>
                        <Text style={{ fontSize: 14, color: "#F21418" }}>￥{item.value}</Text>
                    </View>
                </View>
            </View>
        )
    }

    renderEmpty() {
        let { orders, isOver, page } = this.state
        if (orders.length == 0 && isOver && page == 1) {
            return (
                <View style={{ paddingVertical: 150, alignItems: 'center' }}>
                    <Text style={{ fontSize: 12, color: "#9a9a9a" }}>您还没有可以提现的收益</Text>
                </View>
            )
        } else {
            return <View />
        }

    }

    toCash(){
        let {totalAmount,activeIds} = this.state
        this.props.navigation.push('applyWithdrawal',{
            amount:totalAmount,
            ids:activeIds
        })
    }

    async onEndReached() {
        let { page, isOver } = this.state
        if (!isOver) {
            await this.setState({ page: page + 1 })
            this.getList()
        }
    }

    render() {
        let { isLoading, orders, totalAmount } = this.state
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: '选择收益' }} />
                <FlatList
                    style={{ flex: 1, padding: 10 }}
                    data={orders}
                    renderItem={this._renderRows}
                    ListEmptyComponent={this.renderEmpty.bind(this)}
                    keyExtractor={(item, index) => index + ''}
                    showsVerticalScrollIndicator={false}
                    onEndReachedThreshold={0.1}
                    onEndReached={this.onEndReached.bind(this)}
                />
                <View style={styles.bottom_view}>
                    <View style={{ paddingLeft: 15 }}>
                        <Text>提现金额:¥{totalAmount}</Text>
                    </View>
                    {
                        !totalAmount ?
                            <View style={[styles.apply_btn,{backgroundColor:"#9a9a9a"}]}>
                                <Text style={{ fontSize: 14, color: "#fff" }}>申请提现</Text>
                            </View> :
                            <TouchableOpacity onPress={()=>this.toCash()} style={styles.apply_btn}>
                                <Text style={{ fontSize: 14, color: "#fff" }}>申请提现</Text>
                            </TouchableOpacity>
                    }

                </View>
                {isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    section_view: {
        backgroundColor: "#fff",
        height: 40,
        paddingHorizontal: 15,
        flexDirection: 'row',
    },
    section_item: {
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 25,
    },
    record_between: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8
    },
    list_item: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: "#fff",
        borderRadius: 10,
        marginTop: 10,
        flexDirection: 'row'
    },
    active_circle: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: "#BCBCBC",
        borderRadius: 10
    },
    bottom_view: {
        backgroundColor: "#fff",
        height: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    apply_btn: {
        width: 120,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#55B4B4"
    }
})