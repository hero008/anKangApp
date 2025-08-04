import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    ImageBackground,
    FlatList
} from 'react-native'
import Header from '../../component/header'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
import api from '../../api/api'
import Loading from '../../component/loading'
import { Dropdown } from 'beeshell'

//我的服务分 界面
export default class serviceScore extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isLoading: false,
            page: 1,
            type: 1,
            scoreList: [],
            isOver: false,
            monthCoin: 0
        }
    }


    componentDidMount() {
        this.getList()
    }


    async getList() {
        let { page, type, scoreList } = this.state
        let obj = {
            page,
            type
        }
        await this.setLoading(true)
        api.getScore(obj).then(async res => {
            await this.setLoading(false)
            let { monthCoin, list, pageCount } = res.data
            let isOver = page >= pageCount
            scoreList = scoreList.concat(list)
            this.setState({
                monthCoin,
                isOver,
                scoreList
            })
        })
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    _renderRows = ({ item }) => {
        let {type} = this.state
        return (
            <View style={styles.list_item}>
                <View style={styles.price_txt}>
                    <Text style={{ fontSize: 13, color: '#F21418' }}>{type==1?'+':''}{item.score}分</Text>
                </View>
                <View style={{ paddingVertical: 8 }}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>订单编号：{item.order_sn}</Text>
                </View>
                <View style={{ paddingVertical: 8 }}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>起点信息：{item.order_start_address}</Text>
                </View>
                <View style={{ paddingVertical: 8 }}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>终点信息：{item.order_end_address}</Text>
                </View>
                <View style={{ paddingVertical: 8 }}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>备注：{item.memo}</Text>
                </View>
                <View style={{ paddingVertical: 8 }}>
                    <Text style={{ fontSize: 13, color: "#666666" }}>订单状态：{item.order_status_text}</Text>
                </View>
                <View style={{ paddingVertical: 8, alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 12, color: '#666666' }}>{item.createtime} 下单</Text>
                </View>
            </View>
        )
    }


    renderEmpty() {
        let { isOver, scoreList } = this.state
        if (isOver && scoreList.length == 0) {
            return (
                <View style={{ paddingVertical: 100, alignItems: 'center' }}>
                    <Image
                        source={require('../../static/empty.png')}
                        resizeMode={'cover'}
                        style={{ width: 190, height: 160, marginBottom: 10 }}
                    />
                    <Text>还没有产生服务分</Text>
                </View>
            )
        } else {
            return <View />
        }
    }


    renderFooter() {
        let { isOver, scoreList } = this.state
        if (scoreList.length > 0) {
            return (
                <View style={{ paddingVertical: 15, alignItems: 'center' }}>
                    <Text>{isOver ? '没有更多了...' : '加载中...'}</Text>
                </View>
            )
        } else {
            return <View />
        }
    }

    async onEndReached() {
        let { page, isOver, scoreList } = this.state
        if (!isOver && scoreList.length > 0) {
            await this.setState({ page: page + 1 })
            this.getList()
        }
    }

    async changeType() {
        let { type } = this.state
        type = type === 1 ? 2 : 1
        await this.setState({
            type,
            page:1,
            isOver:false,
            scoreList:[]
        })
        this.getList()
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: "我的服务分" }} />
                <View style={{ flex: 1 }}>
                    <View style={{ backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 15, }}>
                        <ImageBackground
                            source={require('../../static/score_bg.png')}
                            style={styles.score_bg}
                        >
                            <View style={styles.scroe_info}>
                                <Text style={{ fontSize: 13, color: '#111111', marginBottom: 10 }}>本月服务分</Text>
                                <Text style={{ fontSize: 14, color: '#111111', fontWeight: 'bold' }}><Text style={{ fontSize: 30 }}>{this.state.monthCoin}</Text> 分</Text>
                            </View>
                        </ImageBackground>
                    </View>
                    <View style={styles.section_item}>
                        <Text style={{ fontSize: 13, color: '#333333' }}>筛选类型</Text>
                        <TouchableOpacity onPress={() => this.changeType()} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: 13, color: '#333333' }}>服务分{this.state.type==1?'增加':'消耗'}</Text>
                            <Icon name='swap-vertical-outline' size={10} color="#333333" />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        style={{ flex: 1 }}
                        contentContainerStyle={{ padding: 10 }}
                        data={this.state.scoreList}
                        renderItem={this._renderRows}
                        ListEmptyComponent={this.renderEmpty.bind(this)}
                        ListFooterComponent={this.renderFooter.bind(this)}
                        keyExtractor={(item, index) => index + '_'}
                        showsVerticalScrollIndicator={false}
                        onEndReachedThreshold={0.1}
                        onEndReached={this.onEndReached.bind(this)}
                    />
                </View>
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    score_bg: {
        width: '100%',
        height: (util.size.width - 20) / 355 * 120,
    },
    scroe_info: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        paddingLeft: 20,
        justifyContent: 'center'
    },
    section_item: {
        backgroundColor: "#fff",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        height: 40,
    },
    list_item: {
        backgroundColor: "#fff",
        borderRadius: 7.5,
        paddingVertical: 15,
        paddingHorizontal: 15,
        marginBottom: 10
    },
    price_txt: {
        position: 'absolute',
        top: 15,
        right: 15,
    }
})
