import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    FlatList
} from 'react-native'
import Header from '../../component/header'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
// 我的取消界面
export default class myCancel extends Component {
    constructor(props) {
        super(props)
        this.state = {
            page: 1,
            limit: 10,
            orderList: [],
            isOver: false,
            isLoading: false,
            total: 0
        }
    }

    componentDidMount() {
        this.getList()
    }
    getList() {
        let { page, limit, orderList } = this.state
        let obj = {
            page,
            limit
        }
        Api.getDefaultRecord(obj).then(res => {
            let list = res.data.list
            let isOver = res.data.pageCount <= page
            let total = res.data.count
            orderList = orderList.concat(list)
            this.setState({
                orderList,
                isOver,
                total
            })
        })
    }

    _renderRows =({item}) =>{
        return (
            <View style={styles.list_item}>
                <View style={{ paddingVertical: 5 }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>订单编号：{item.order_sn}</Text>
                </View>
                <View style={{ paddingVertical: 5 }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>起点信息：{item.start_way}</Text>
                </View>
                <View style={{ paddingVertical: 5 }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>终点信息：{item.end_way}头</Text>
                </View>
                <View style={{ paddingVertical: 5 }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>订单状态：已取消</Text>
                </View>
                <View style={{ paddingVertical: 5 }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>取消原因：{item.user_type == 2 ? '个人原因' : '外部原因'}</Text>
                </View>
                <View style={{ paddingVertical: 5 }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>备注内容:  {item.content}</Text>
                </View>
                <View style={{ paddingTop: 10, paddingBottom: 15, alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 13, color: '#465157' }}>{item.add_time} 下单</Text>
                </View>
            </View>
        )
    }

    listHeader() {
        return (
            <View style={styles.total_view}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Image
                        source={require('../../static/cancel.png')}
                        style={{ width: 15, height: 15, marginRight: 5 }}
                    />
                    <Text style={{ fontSize: 13, color: "#000000" }}>当前违约次数</Text>
                </View>
                <Text style={{ fontSize: 13, color: "#E92700" }}>{this.state.total}次</Text>
            </View>
        )
    }

    renderEmpty(){
        let {isOver,orderList,page} = this.state
        if(isOver&&orderList.length==0&&page==1){
            return(
                <View style={{alignItems:'center',paddingVertical:150}}>
                    <Text style={{fontSize:14,color:"#9a9a9a"}}>你还没有取消记录</Text>
                </View>
            )
        }else{
            return <View/>
        }
       
    }

    async onEndReached(){
        let {page,isOver} = this.state
        if(!isOver){
            await this.setState({
                page:page+1
            })
            this.getList()
        }
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '我的取消' }} />
                <FlatList
                    style={{ flex: 1 }}
                    contentContainerStyle={{ padding: 10 }}
                    data={this.state.orderList}
                    renderItem={this._renderRows}
                    ListEmptyComponent={this.renderEmpty.bind(this)}
                    ListHeaderComponent={this.listHeader.bind(this)}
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
    total_view: {
        backgroundColor: "#fff",
        height: 40,
        borderRadius: 7.5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        marginBottom: 10
    },
    list_item: {
        backgroundColor: "#fff",
        marginBottom: 10,
        paddingHorizontal: 15,
        paddingTop: 15,
        borderRadius: 7.5,
    }
})