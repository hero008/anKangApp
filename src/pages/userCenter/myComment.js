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
import Icon from 'react-native-vector-icons/Ionicons'
import Api from '../../api/api'
import Loading from '../../component/loading'
// 我的评价界面
export default class myComment extends Component {
    constructor(props) {
        super(props)
        this.state = {
            page: 1,
            limit: 10,
            isLoading: false,
            isOver: false,
            comment: [],
        }
    }

    componentDidMount() {
        this.getComment()
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    async getComment() {
        await this.setLoading(true)
        let { page, limit, comment } = this.state
        let obj = { page, limit }
        Api.getComment(obj).then(res => {
            this.setLoading(false)
            if (res.status == 0) {
                let list = res.data.list
                let isOver = page >= res.data.pageCount
                comment = comment.concat(list)
                this.setState({
                    comment,
                    isOver
                })
            }
        })
    }

    _renderRows = ({ item, index }) => {
        return (
            <View key={index} style={styles.list_item}>
                <View style={{ paddingTop: 20, paddingBottom: 15, flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 20, color: '#212E33', fontWeight: 'bold' }}>出租车</Text>
                    <View style={styles.status_view}>
                        <Text style={{ fontSize: 10, color: "#0393DC" }}>已完成</Text>
                    </View>
                </View>
                <View style={styles.driver_info}>
                    <Image
                        source={item.user_avatar?{uri:item.user_avatar}:require('../../static/male.png')}
                        style={{ width: 40, height: 40, borderRadius: 20 }}
                    />
                    <View style={{ flex: 1, paddingLeft: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                            <Text style={{ fontSize: 15, color: '#000000', fontWeight: 'bold' }}>{item.user_name}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                                <Icon name={'star'} color={'#FFBC57'} size={12} />
                                <Text style={{ fontSize: 11, color: "#505050", marginLeft: 3 }}>{item.score}</Text>
                            </View>
                        </View>
                        <Text style={{ fontSize: 11, color: '#505050' }}>{item.order_trip_type == 1?'实时订单，请尽快联系前往':'预约订单,请按时前往'}</Text>
                    </View>
                </View>
                <View style={styles.place_item}>
                    <View style={[styles.place_icon, styles.start_icon]} />
                    <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
                        <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157', marginRight: 10 }}>{item.start_address_info}</Text>
                        {/* <Text style={{ fontSize: 13, color: "#465157" }}>500m</Text> */}
                    </View>
                </View>
                <View style={styles.place_item}>
                    <View style={[styles.place_icon, styles.end_icon]} />
                    <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row' }}>
                        <Text numberOfLines={1} style={{ fontSize: 13, color: '#465157' }}>{item.end_address_info}</Text>
                    </View>
                </View>
                <View style={styles.price_info}>
                    <Text style={{ fontSize: 13, color: '#999999' }}>行车里程：{item.distance||0}公里</Text>
                    <Text style={{ fontSize: 13, color: '#E92700' }}>￥ {item.estimate_amount}</Text>
                </View>
                <View style={{ paddingTop: 15 }}>
                    <Text style={{ fontSize: 13, color: '#333333', marginBottom: 10 }}>评价详情</Text>
                    <Text style={{ fontSize: 13, color: '#999999', lineHeight: 20 }}>{item.content}</Text>
                </View>
            </View>
        )
    }

    renderEmpty() {
        let { page, isOver, comment } = this.state
        if (page == 1 && isOver && comment.length == 0) {
            return (
                <View style={{ alignItems: 'center', paddingTop: 100 }}>
                    <Image
                        source={require('../../static/empty.png')}
                        style={{ width: 190, height: 160, marginBottom: 10 }}
                    />
                    <Text style={{ fontSize: 12, color: "#465157" }}>还没有人对你添加过评论</Text>
                </View>
            )
        } else {
            return <View />
        }
    }

    renderFooter() {
        let {isOver,comment} = this.state
        if(isOver&&comment.length>0){
            return(
                <View style={{paddingVertical:15,alignItems:'center'}}>
                    <Text style={{fontSize:12,color:"#9a9a9a"}}>没有更多了</Text>
                </View>
            )
        }else{
            return <View/>
        }
    }

    async onEndReached() {
        let {page,isOver} = this.state
        if(!isOver){
            await this.setState({
                page:page+1
            })
            this.getComment()
        }
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '我的评价' }} />
                <FlatList
                    style={{ flex: 1, padding: 10 }}
                    data={this.state.comment}
                    renderItem={this._renderRows}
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
    list_item: {
        backgroundColor: "#fff",
        marginBottom: 10,
        borderRadius: 7.5,
        paddingHorizontal: 15,
        paddingBottom: 17
    },
    status_view: {
        width: 48,
        height: 15,
        backgroundColor: "#E7F5FC",
        borderRadius: 2.5,
        alignItems: 'center',
        justifyContent: 'center',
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
    price_info: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE"
    }
})