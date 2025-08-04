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
import util from '../../common/utils'
import Loading from '../../component/loading'

// 消息通知界面
export default class messageCenter extends Component {
    constructor(props) {
        super(props)
        this.state = {
            page: 1,
            limit: 10,
            article: [],
            isOver: false,
            isLoading: false
        }
    }

    componentDidMount() {
        this.getList()
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }

    getList() {
        let { page, limit, article } = this.state
        let obj = {
            page,
            limit
        }
        this.setLoading(true)
        Api.getArticle(obj).then(res => {
            this.setLoading(false)
            let list = res.data.list
            let isOver = res.data.pageCount <= page
            article = article.concat(list)
            this.setState({
                article,
                isOver
            })
        })
    }

    toDetail(item) {
        this.props.navigation.push('articleDetail', {
            article_id: item.id,
            title: item.title
        })
    }

    _renderRows = ({ item, index }) => {
        return (
            <TouchableOpacity onPress={() => this.toDetail(item)} style={styles.list_item}>
                <Image
                    source={{ uri: item.pictrue }}
                    style={{ width: 50, height: 50 }}
                />
                <View style={{ flex: 1, paddingLeft: 10, height: 50, justifyContent: 'space-between' }}>
                    <Text numberOfLines={1} style={{ fontSize: 14, color: "#000000", fontWeight: 'bold' }}>{item.title}</Text>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ fontSize: 12, color: "#465157" }}>{item.add_time}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    renderEmpty() {
        let { article, page, isOver } = this.state
        if (isOver && page == 1 && article.length == 0) {
            return (
                <View style={{ paddingVertical: 150, alignItems: 'center' }}>
                    <Text>没有通知消息</Text>
                </View>
            )
        } else {
            return <View />
        }
    }

    async onEndReached() {
        let { isOver, page } = this.state
        if (!isOver) {
            await this.setState({
                page: page + 1
            })
            this.getList()
        }
    }

    render() {
        return (
            <View style={{ flex: 1 }}>
                <Header navigation={this.props.navigation} initObj={{ title: '消息通知' }} />
                <FlatList
                    style={{ flex: 1, padding: 10 }}
                    data={this.state.article}
                    renderItem={this._renderRows}
                    ListEmptyComponent={this.renderEmpty.bind(this)}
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
        padding: 15,
        flexDirection: 'row',
        borderRadius: 7.5,
        marginBottom: 10,
    }
})